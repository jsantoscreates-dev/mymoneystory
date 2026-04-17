import { useState } from 'react';
import { Card } from '../components/Card';
import { layout, spacing } from '../tokens';
import { Dropdown } from '../components/Dropdown';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { MOTION_EASE_SOFT, motionDurations } from '../motionTokens';
import { useDemoStore } from '../demo/demoStore';

const yearOptions = [
  { value: '2026', label: '2026' },
  { value: '2025', label: '2025' },
  { value: '2024', label: '2024' },
];

// Random pill values for demo
const randomDeltas = [
  { value: '+5.1% last month', type: 'increase' },
  { value: '-2.3% last month', type: 'decrease' },
  { value: '+8.7% last month', type: 'increase' },
  { value: '-4.2% last month', type: 'decrease' },
  { value: '+1.9% last month', type: 'increase' },
];

/** Figma 103:25 – History page with monthly rows */
export function History() {
  const [selectedYear, setSelectedYear] = useState('2026');
  const reduceMotion = useReducedMotion();
  const { derived } = useDemoStore();
  const rows = derived.historyRowsForYear(Number(selectedYear));

  return (
    <div style={{ width: '100%' }}>
      <Card style={{ paddingBottom: 0 }}>
        <div className="gap-section" style={{ display: 'flex', flexDirection: 'column' }}>
          {/* Figma 103:36 – Year selector */}
          <Dropdown
            options={yearOptions}
            value={selectedYear}
            onChange={setSelectedYear}
            ariaLabel="Select year"
            triggerWidth={160}
          />

          {/* Figma 103:205 – Monthly rows */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={selectedYear}
              style={{ display: 'flex', flexDirection: 'column', gap: layout.modalStackGap, width: '100%' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={reduceMotion ? { duration: 0 } : { duration: motionDurations.page, ease: MOTION_EASE_SOFT }}
            >
              {rows.map((row, idx) => (
                <motion.div
                  key={row.month}
                  className={`history-row ${row.hasBorder ? 'history-row--bordered' : ''}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : {
                          duration: motionDurations.reveal,
                          ease: MOTION_EASE_SOFT,
                          delay: Math.min(idx * 0.05, 0.25),
                        }
                  }
                >
                {/* Left: month info */}
                <div className="history-row-info">
                  <span className="history-month">{row.month}</span>

                  <span className="history-amount">{row.amount.toFixed(2)}€</span>

                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: 33,
                    padding: `0 ${spacing.small}px`,
                    borderRadius: 8,
                    background: randomDeltas[idx % randomDeltas.length].type === 'increase' ? '#f1baba' : '#c8e9cf',
                    flexShrink: 0,
                  }}>
                    <span style={{
                      fontWeight: 500,
                      fontSize: 14,
                      lineHeight: '21px',
                      letterSpacing: '0.14px',
                      color: randomDeltas[idx % randomDeltas.length].type === 'increase' ? '#982020' : '#2f6f40',
                      whiteSpace: 'nowrap',
                    }}>
                      {randomDeltas[idx % randomDeltas.length].value}
                    </span>
                  </div>
                </div>

                {/* Right: action buttons */}
                <div className="history-row-actions">
                  <button
                    className="btn-secondary"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: `${layout.buttonPaddingY}px ${layout.buttonPaddingX}px`,
                      borderRadius: 16,
                      fontFamily: "'Hanken Grotesk', sans-serif",
                      fontWeight: 500,
                      fontSize: 14,
                      lineHeight: '21px',
                      letterSpacing: '0.14px',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    View details
                  </button>

                  <button
                    className="btn-primary"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: `${layout.buttonPaddingY}px ${layout.buttonPaddingX}px`,
                      borderRadius: 16,
                      fontFamily: "'Hanken Grotesk', sans-serif",
                      fontWeight: 500,
                      fontSize: 14,
                      lineHeight: '21px',
                      letterSpacing: '0.14px',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Export to Excel
                  </button>
                </div>
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </Card>
    </div>
  );
}
