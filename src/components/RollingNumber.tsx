import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

type Easing = [number, number, number, number];

export type RollingNumberProps = {
  /** The numeric value to animate to. */
  value: number;
  /**
   * Formatter that returns the full display string (e.g. "1,887.32€").
   * Non-digit characters remain stable (do not roll).
   */
  format: (value: number) => string;
  className?: string;
  /**
   * Duration in seconds. Default: 1.1
   * Premium calm duration — quick start, soft deceleration.
   */
  durationSeconds?: number;
  /**
   * Easing curve. Default: [0.215, 0.61, 0.355, 1]
   * Smooth ease-out for elegant, calm motion.
   */
  ease?: Easing;
  /**
   * Subtle per-digit stagger in seconds.
   * Default: 0.02 (20ms)
   */
  staggerSeconds?: number;
  /**
   * Optional base delay applied to the whole number (before per-digit stagger).
   * Useful for sequencing multiple animations on a screen.
   */
  delaySeconds?: number;
};

/**
 * Premium ease-out curve: fast launch, smooth deceleration.
 * cubic-bezier(0.12, 0.78, 0.22, 1)
 */
const DEFAULT_EASE: Easing = [0.12, 0.78, 0.22, 1];
const DEFAULT_DURATION_SECONDS = 1.32;

function isDigitChar(ch: string) {
  return ch >= '0' && ch <= '9';
}

type Token =
  | { type: 'char'; ch: string; key: string }
  | { type: 'digit'; ch: string; key: string; kind: 'int' | 'frac'; place: number };

function lastDecimalSeparatorIndex(chars: string[]) {
  const dot = chars.lastIndexOf('.');
  const comma = chars.lastIndexOf(',');
  return Math.max(dot, comma);
}

/**
 * Tokenize a formatted currency string into stable digit columns:
 * - Integer digits are keyed by place value from the right: i-0 (ones), i-1 (tens), ...
 * - Fractional digits are keyed from the left: f-0 (tenths), f-1 (hundredths), ...
 * - Non-digit characters keep positional keys.
 */
function tokenizeFormatted(formatted: string): Token[] {
  const chars = Array.from(formatted);
  const decIdx = lastDecimalSeparatorIndex(chars);

  const intDigitIndices: number[] = [];
  const fracDigitIndices: number[] = [];

  chars.forEach((ch, idx) => {
    if (!isDigitChar(ch)) return;
    if (decIdx >= 0 && idx > decIdx) fracDigitIndices.push(idx);
    else intDigitIndices.push(idx);
  });

  const idxToDigitKey = new Map<number, { key: string; kind: 'int' | 'frac'; place: number }>();
  [...intDigitIndices].reverse().forEach((idx, place) => {
    idxToDigitKey.set(idx, { key: `i-${place}`, kind: 'int', place });
  });
  fracDigitIndices.forEach((idx, place) => {
    idxToDigitKey.set(idx, { key: `f-${place}`, kind: 'frac', place });
  });

  return chars.map((ch, idx) => {
    const d = idxToDigitKey.get(idx);
    if (!d) return { type: 'char', ch, key: `c-${idx}` };
    return { type: 'digit', ch, key: d.key, kind: d.kind, place: d.place };
  });
}

function safeDigit(ch: string | undefined): number {
  if (!ch) return 0;
  const d = Number(ch);
  return Number.isFinite(d) && d >= 0 && d <= 9 ? d : 0;
}

// Fixed number of digit rows - enough for smooth rolling without growing indefinitely
const DIGIT_ROWS = 30;

/**
 * Premium rolling/odometer-style number animation.
 *
 * Key stability features:
 * - Fixed row count prevents layout issues
 * - Stable keys based on digit position
 * - Full value always rendered for accessibility
 * - Graceful reduced motion fallback
 */
export function RollingNumber({
  value,
  format,
  className,
  durationSeconds = DEFAULT_DURATION_SECONDS,
  ease = DEFAULT_EASE,
  staggerSeconds = 0.025,
  delaySeconds = 0,
}: RollingNumberProps) {
  const reduceMotion = useReducedMotion();
  const rootRef = useRef<HTMLSpanElement | null>(null);
  const [digitHeightPx, setDigitHeightPx] = useState(0);

  const formatted = useMemo(() => format(value), [format, value]);
  const tokens = useMemo(() => tokenizeFormatted(formatted), [formatted]);

  // Measure digit height from computed font size
  useLayoutEffect(() => {
    if (reduceMotion) return;
    const el = rootRef.current;
    if (!el) return;
    const fontSize = parseFloat(getComputedStyle(el).fontSize || '16');
    if (Number.isFinite(fontSize) && fontSize > 0) {
      setDigitHeightPx(fontSize);
    }
  }, [reduceMotion]);

  // Track target indices for each digit position (for upward rolling)
  const [targetIndices, setTargetIndices] = useState<Record<string, number>>({});
  const prevFormattedRef = useRef<string | null>(null);

  useEffect(() => {
    const prevFormatted = prevFormattedRef.current;
    prevFormattedRef.current = formatted;

    if (reduceMotion) {
      // For reduced motion, just set indices directly without animation
      const indices: Record<string, number> = {};
      tokens.forEach((t) => {
        if (t.type === 'digit') {
          indices[t.key] = safeDigit(t.ch);
        }
      });
      setTargetIndices(indices);
      return;
    }

    // Parse previous tokens for comparison
    const prevTokens = prevFormatted ? tokenizeFormatted(prevFormatted) : null;
    const prevDigitMap = new Map<string, number>();
    if (prevTokens) {
      prevTokens.forEach((t) => {
        if (t.type === 'digit') {
          prevDigitMap.set(t.key, safeDigit(t.ch));
        }
      });
    }

    setTargetIndices((current) => {
      const next: Record<string, number> = {};

      tokens.forEach((t) => {
        if (t.type !== 'digit') return;

        const targetDigit = safeDigit(t.ch);
        const prevDigit = prevDigitMap.get(t.key) ?? targetDigit;
        const currentIndex = current[t.key] ?? 10 + targetDigit; // Start at cycle 1 for initial reveal

        // Calculate next index ensuring upward motion
        const currentCycle = Math.floor(currentIndex / 10);
        let nextIndex = currentCycle * 10 + targetDigit;

        // If we need to go to a lower digit, roll up to next cycle
        if (nextIndex <= currentIndex && targetDigit !== (currentIndex % 10)) {
          nextIndex += 10;
        }

        // For initial render, start one cycle up for entrance animation
        if (!prevFormatted) {
          nextIndex = 10 + targetDigit;
        }

        // Clamp to prevent runaway growth (wrap back after many cycles)
        if (nextIndex >= DIGIT_ROWS - 5) {
          // Reset to lower cycle while maintaining digit
          nextIndex = 10 + targetDigit;
        }

        next[t.key] = nextIndex;
      });

      return next;
    });
  }, [formatted, reduceMotion, tokens]);

  // Calculate Y offset for a given target index
  const getYOffset = (targetIndex: number): number => {
    if (reduceMotion || digitHeightPx <= 0) return 0;
    return -targetIndex * digitHeightPx;
  };

  // Reduced motion: show static formatted value
  if (reduceMotion) {
    return (
      <span className={className} aria-label={formatted}>
        {formatted}
      </span>
    );
  }

  return (
    <span
      ref={rootRef}
      className={`rolling-number ${className || ''}`.trim()}
      aria-label={formatted}
    >
      {tokens.map((t, idx) => {
        if (t.type === 'char') {
          return (
            <span key={t.key} className="rolling-char" aria-hidden="true">
              {t.ch}
            </span>
          );
        }

        const targetIndex = targetIndices[t.key] ?? safeDigit(t.ch);
        const digitOrderDelay = Math.min(idx * staggerSeconds, 0.1);

        return (
          <span key={t.key} className="rolling-digit" aria-hidden="true">
            <motion.span
              className="rolling-digit-stack"
              animate={{ y: getYOffset(targetIndex) }}
              transition={{
                duration: durationSeconds,
                ease,
                delay: delaySeconds + digitOrderDelay,
              }}
            >
              {Array.from({ length: DIGIT_ROWS }, (_, i) => (
                <span key={i} className="rolling-digit-row">
                  {i % 10}
                </span>
              ))}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}

