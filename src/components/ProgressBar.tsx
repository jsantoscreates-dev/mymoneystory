import { colors, spacing } from '../tokens';
import { animate, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { RollingNumber } from './RollingNumber';
import { MOTION_EASE_OUT_PREMIUM, overviewMotion } from '../motionTokens';
import type { CategoryStat } from '../demo/types';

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
  const [percentText, setPercentText] = useState(() => `${percent}%`);

  useEffect(() => {
    if (reduceMotion) {
      setPercentText(`${percent}%`);
      return;
    }

    // Keep the percentage count synchronized with the bar fill:
    // same delay, duration, and ease curve.
    setPercentText('0%');
    const controls = animate(0, percent, {
      duration: overviewMotion.categoryBarDuration,
      ease: MOTION_EASE_OUT_PREMIUM,
      delay: rowDelay,
      onUpdate: (latest) => setPercentText(`${Math.round(latest)}%`),
    });

    return () => controls.stop();
  }, [percent, reduceMotion, rowDelay]);

  return (
    <div className="category-row">
      <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.tight, width: '100%' }}>
        <span style={{ fontWeight: 500, fontSize: 16, lineHeight: '24px', letterSpacing: '0.16px', color: colors.primary }}>
          {name}
        </span>

        <div className="bar-container">
          <div style={{ position: 'absolute', inset: 0, backgroundColor: trackColor, borderRadius: 16 }} />

          <motion.div
            key={`${name}-${fillPercent}`}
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
                    ease: MOTION_EASE_OUT_PREMIUM,
                    delay: rowDelay,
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
            {percentText}
          </span>

          <span
            className="bar-amount"
            style={{
              position: 'absolute',
              right: 16,
              top: '50%',
              transform: 'translateY(-50%)',
              fontWeight: 500,
              color: colors.primary,
              pointerEvents: 'none',
              whiteSpace: 'nowrap',
            }}
          >
            <RollingNumber
              value={amount}
              format={(n) => `${n.toFixed(2)}€`}
              durationSeconds={overviewMotion.categoryAmountDuration}
              ease={MOTION_EASE_OUT_PREMIUM}
              staggerSeconds={0.02}
              delaySeconds={rowDelay + 0.04}
            />
          </span>
        </div>
      </div>
    </div>
  );
}
