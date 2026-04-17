import { animate, useReducedMotion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';

type Easing = [number, number, number, number];

export type AnimatedCurrencyProps = {
  value: number;
  /**
   * Optional duration in seconds.
   * Default: 0.9
   */
  durationSeconds?: number;
  /**
   * Optional delay in seconds.
   * Default: 0
   */
  delaySeconds?: number;
  /**
   * Optional easing curve.
   * Default: [0.16, 1, 0.3, 1]
   */
  ease?: Easing;
  className?: string;
};

const DEFAULT_EASE: Easing = [0.16, 1, 0.3, 1];
const DEFAULT_DURATION_SECONDS = 0.9;

function safeNumber(v: unknown) {
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}

function formatEuro(n: number) {
  // Keep existing design: dot decimal separator + trailing €.
  return `${n.toFixed(2)}€`;
}

/**
 * Stable, full-value currency counter.
 * Animates the numeric value, formats at the display layer each frame.
 * Never renders partial digits.
 */
export function AnimatedCurrency({
  value,
  durationSeconds = DEFAULT_DURATION_SECONDS,
  delaySeconds = 0,
  ease = DEFAULT_EASE,
  className,
}: AnimatedCurrencyProps) {
  const reduceMotion = useReducedMotion();

  const target = useMemo(() => safeNumber(value), [value]);
  const prevTargetRef = useRef(target);
  const [display, setDisplay] = useState(() => target);

  useEffect(() => {
    const from = safeNumber(prevTargetRef.current);
    const to = target;
    prevTargetRef.current = to;

    if (reduceMotion || durationSeconds <= 0) {
      setDisplay(to);
      return;
    }

    const controls = animate(from, to, {
      duration: durationSeconds,
      delay: delaySeconds,
      ease,
      onUpdate: (latest) => setDisplay(safeNumber(latest)),
    });

    return () => controls.stop();
  }, [delaySeconds, durationSeconds, ease, reduceMotion, target]);

  return (
    <span className={className} aria-label={formatEuro(display)}>
      {formatEuro(display)}
    </span>
  );
}

