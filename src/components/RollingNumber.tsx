import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';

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
   * Default: 0.8
   * Matches the requested motion values.
   */
  durationSeconds?: number;
  /**
   * Default: [0.16, 1, 0.3, 1]
   * Matches the requested motion values.
   */
  ease?: Easing;
  /**
   * Subtle per-digit stagger in seconds.
   * Default: 0.03 (30ms)
   */
  staggerSeconds?: number;
  /**
   * Optional base delay applied to the whole number (before per-digit stagger).
   * Useful for sequencing multiple animations on a screen.
   */
  delaySeconds?: number;
};

const DEFAULT_EASE: Easing = [0.16, 1, 0.3, 1];
const DEFAULT_DURATION_SECONDS = 0.8;

function isDigitChar(ch: string) {
  return ch >= '0' && ch <= '9';
}

function toDigitsArray(text: string) {
  return Array.from(text);
}

function buildDigitMap(formatted: string) {
  const chars = toDigitsArray(formatted);
  const digitPositions: number[] = [];
  chars.forEach((c, i) => {
    if (isDigitChar(c)) digitPositions.push(i);
  });
  const positionToDigitOrder = new Map<number, number>();
  digitPositions.forEach((pos, order) => positionToDigitOrder.set(pos, order));
  return { chars, digitPositions, positionToDigitOrder };
}

/**
 * Per-digit rolling vertical animation (odometer-like).
 * Digits always roll upward.
 */
export function RollingNumber({
  value,
  format,
  className,
  durationSeconds = DEFAULT_DURATION_SECONDS,
  ease = DEFAULT_EASE,
  staggerSeconds = 0.03,
  delaySeconds = 0,
}: RollingNumberProps) {
  const reduceMotion = useReducedMotion();

  const formatted = useMemo(() => format(value), [value, format]);
  const { chars, digitPositions, positionToDigitOrder } = useMemo(
    () => buildDigitMap(formatted),
    [formatted],
  );

  // Store the current "index" for each digit column.
  // Index is an integer; visible digit is index % 10 (because we render repeating 0-9).
  const [digitIndices, setDigitIndices] = useState<number[]>(() => {
    // First reveal: roll one full cycle upward into place.
    // Start at digit, animate to digit + 10.
    return digitPositions.map((pos) => {
      const d = Number(chars[pos]);
      return d + 10;
    });
  });

  const prevFormattedRef = useRef<string | null>(null);

  useEffect(() => {
    if (reduceMotion) {
      // Snap digits to their target without rolling.
      setDigitIndices(
        digitPositions.map((pos) => {
          const d = Number(chars[pos]);
          return d;
        }),
      );
      prevFormattedRef.current = formatted;
      return;
    }

    const prevFormatted = prevFormattedRef.current;
    prevFormattedRef.current = formatted;

    // First reveal: do a subtle full-cycle roll upward.
    if (!prevFormatted) {
      setDigitIndices(
        digitPositions.map((pos) => {
          const d = Number(chars[pos]);
          return d + 10;
        }),
      );
      return;
    }

    // When formatted string length changes (e.g., separators), rebuild indices.
    // We still ensure an upward move into the new digits.
    const prevChars = toDigitsArray(prevFormatted);
    const prevDigitPositions: number[] = [];
    prevChars.forEach((c, i) => {
      if (isDigitChar(c)) prevDigitPositions.push(i);
    });

    setDigitIndices((current) => {
      const next: number[] = [];
      digitPositions.forEach((pos, digitIdx) => {
        const nextDigit = Number(chars[pos]);

        const prevPos = prevDigitPositions[digitIdx];
        const prevDigit = prevPos != null && isDigitChar(prevChars[prevPos]) ? Number(prevChars[prevPos]) : nextDigit;

        // Ensure upward motion:
        // - if next digit >= prev digit: move to nextDigit (same cycle)
        // - else: add 10 to wrap upward through 9→0
        const base = nextDigit >= prevDigit ? nextDigit : nextDigit + 10;

        // Ensure we always increase from the currently displayed cycle.
        const currentIndex = current[digitIdx] ?? prevDigit;
        const currentCycleBase = Math.floor(currentIndex / 10) * 10;
        let target = currentCycleBase + base;
        if (target <= currentIndex) target += 10;

        next.push(target);
      });
      return next;
    });
  }, [chars, digitPositions, formatted, reduceMotion]);

  return (
    <span className={`rolling-number ${className || ''}`.trim()} aria-label={formatted}>
      {chars.map((ch, charIndex) => {
        if (!isDigitChar(ch)) {
          return (
            <span key={`c-${charIndex}`} className="rolling-char" aria-hidden="true">
              {ch}
            </span>
          );
        }

        const digitOrder = positionToDigitOrder.get(charIndex) ?? 0;
        const targetIndex = digitIndices[digitOrder] ?? Number(ch);

        return (
          <span key={`d-${charIndex}`} className="rolling-digit" aria-hidden="true">
            <motion.span
              className="rolling-digit-stack"
              animate={reduceMotion ? { y: 0 } : { y: `-${targetIndex}em` }}
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : {
                      duration: durationSeconds,
                      ease,
                      delay: delaySeconds + Math.min(digitOrder * staggerSeconds, 0.12),
                    }
              }
            >
              {/* Render 0-9 repeated 3 times for smooth upward rolling across changes */}
              {Array.from({ length: 30 }, (_, i) => (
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

