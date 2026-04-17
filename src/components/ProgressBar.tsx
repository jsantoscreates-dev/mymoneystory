import { colors, spacing } from '../tokens';
import { animate, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { MOTION_EASE_BAR, MOTION_EASE_ROLLING, overviewMotion } from '../motionTokens';
import { RollingNumber } from './RollingNumber';
import type { CategoryStat } from '../demo/types';

function safeNumber(v: unknown) {
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}

function formatEuro(n: number) {
  return `${n.toFixed(2)}€`;
}

interface ProgressBarProps {
  category: CategoryStat;
  rowIndex?: number;
  baseDelaySeconds?: number;
  rowStaggerSeconds?: number;
}

export function ProgressBar({
  category,
  rowIndex = 0,
  baseDelaySeconds = 0,
  rowStaggerSeconds = 0.06,
}: ProgressBarProps) {
  const { name, amount, percent, color, fillPercent, trackColor } = category;
  const reduceMotion = useReducedMotion();
  const rowDelay = baseDelaySeconds + rowIndex * rowStaggerSeconds;

  // Track mount state
  const hasAnimatedRef = useRef(false);
  const prevPercentRef = useRef(percent);

  const [displayPercent, setDisplayPercent] = useState(percent);

  // Animate percentage text when percent changes
  useEffect(() => {
    const isInitialAnimation = !hasAnimatedRef.current;
    const fromValue = isInitialAnimation ? 0 : prevPercentRef.current;
    const toValue = percent;
    const delay = isInitialAnimation ? rowDelay : 0;

    // Update prev ref for next animation
    prevPercentRef.current = percent;
    hasAnimatedRef.current = true;

    if (reduceMotion) {
      setDisplayPercent(percent);
      return;
    }

    // Skip animation if values are the same
    if (fromValue === toValue && !isInitialAnimation) {
      setDisplayPercent(percent);
      return;
    }

    const controls = animate(fromValue, toValue, {
      duration: overviewMotion.categoryBarDuration,
      ease: MOTION_EASE_BAR,
      delay,
      onUpdate: (latest) => {
        setDisplayPercent(Math.round(latest));
      },
    });

    return () => controls.stop();
  }, [percent, reduceMotion, rowDelay]);

  // Use initial delay only on first render
  const shouldUseInitialDelay = !hasAnimatedRef.current;

  return (
    <div className="category-row">
      <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.tight, width: '100%' }}>
        <span style={{ fontWeight: 500, fontSize: 16, lineHeight: '24px', letterSpacing: '0.16px', color: colors.primary }}>
          {name}
        </span>

        <div className="bar-container">
          <div style={{ position: 'absolute', inset: 0, backgroundColor: trackColor, borderRadius: 16 }} />

          <motion.div
            key={name}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              height: '100%',
              backgroundColor: color,
              borderTopLeftRadius: 16,
              borderBottomLeftRadius: 16,
            }}
            initial={reduceMotion ? { width: `${fillPercent}%` } : { width: '0%' }}
            animate={{ width: `${fillPercent}%` }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : {
                    duration: overviewMotion.categoryBarDuration,
                    ease: MOTION_EASE_BAR,
                    delay: shouldUseInitialDelay ? rowDelay : 0,
                  }
            }
          />

          <span
            style={{
              position: 'absolute',
              left: spacing.standard,
              top: '50%',
              transform: 'translateY(-50%)',
              fontWeight: 400,
              fontSize: 12,
              lineHeight: '18px',
              letterSpacing: '0.12px',
              color: '#000',
              pointerEvents: 'none',
            }}
          >
            {displayPercent}%
          </span>

          <RollingNumber
            value={safeNumber(amount)}
            format={formatEuro}
            className="bar-amount"
            durationSeconds={overviewMotion.categoryAmountDuration}
            delaySeconds={shouldUseInitialDelay ? rowDelay + overviewMotion.categoryAmountDelay : 0}
          />
        </div>
      </div>
    </div>
  );
}
