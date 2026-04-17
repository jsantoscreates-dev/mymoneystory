import { DOT_ROWS } from '../mock/data';
import { colors, spacing } from '../tokens';

interface DayGridProps {
  currentDay: number;
  totalDays: number;
}

/** Figma 82:24 / 83:242 – Day grid with 3 dark dots per row, flex layout with 31.5px gap */
export function DayGrid({ currentDay, totalDays }: DayGridProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.tight, width: '100%' }}>
      {/* Figma 88:64 – "Day 6/" medium + "31" regular, color #737373 */}
      <p style={{ margin: 0, fontSize: 16, lineHeight: '24px', letterSpacing: '0.16px' }}>
        <span style={{ fontWeight: 500, color: colors.primary }}>Day {currentDay}</span>
        <span style={{ fontWeight: 400, color: '#737373' }}> of {totalDays}</span>
      </p>

      {/* Figma 83:244 – Rows with gap 24px */}
      <div className="dot-rows">
        {DOT_ROWS.map((count, rowIdx) => {
          const rowStart = DOT_ROWS.slice(0, rowIdx).reduce((s, r) => s + r, 0);
          return (
            <div key={rowIdx} className="dot-row">
              {Array.from({ length: count }, (_, dotIdx) => {
                const globalIdx = rowStart + dotIdx;
                return (
                  <div
                    key={dotIdx}
                    className="dot"
                    style={{
                      backgroundColor: globalIdx < currentDay ? colors.primary : colors.dotEmpty,
                    }}
                  />
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
