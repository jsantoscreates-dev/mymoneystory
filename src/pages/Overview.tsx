import { useEffect, useMemo, useState, useCallback } from 'react';
import { Card } from '../components/Card';
import { colors, layout } from '../tokens';
import { DayGrid } from '../components/DayGrid';
import { ProgressBar } from '../components/ProgressBar';
import { AddExpenseModal } from '../components/AddExpenseModal';
import { Dropdown } from '../components/Dropdown';
import { RollingNumber } from '../components/RollingNumber';
import { overviewMotion } from '../motionTokens';
import { motion, useReducedMotion } from 'framer-motion';
import { useDemoStore } from '../demo/demoStore';

function safeNumber(v: unknown) {
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}

function formatEuro(n: number) {
  return `${n.toFixed(2)}€`;
}

const monthOptions = [
  { value: 'april-2026', label: 'April 2026' },
  { value: 'march-2026', label: 'March 2026' },
  { value: 'february-2026', label: 'February 2026' },
  { value: 'january-2026', label: 'January 2026' },
  { value: 'december-2025', label: 'December 2025' },
  { value: 'november-2025', label: 'November 2025' },
];

/** Figma 82:24 – pixel-perfect overview page */
export function Overview() {
  const reduceMotion = useReducedMotion();
  const { derived, state, addExpense, reset, demoMode, setMonthKey } = useDemoStore();
  const [modalOpen, setModalOpen] = useState(false);

  const selectedMonthFromStore = useMemo(() => {
    // Store is the source of truth; map its month key back to dropdown value.
    if (state.currentMonthKey === '2026-04') return 'april-2026';
    if (state.currentMonthKey === '2026-03') return 'march-2026';
    if (state.currentMonthKey === '2026-02') return 'february-2026';
    if (state.currentMonthKey === '2026-01') return 'january-2026';
    if (state.currentMonthKey === '2025-12') return 'december-2025';
    if (state.currentMonthKey === '2025-11') return 'november-2025';
    return 'april-2026';
  }, [state.currentMonthKey]);

  const [selectedMonth, setSelectedMonth] = useState(selectedMonthFromStore);

  // If something else updates the store month (reset/add expense), keep UI in sync.
  useEffect(() => {
    setSelectedMonth(selectedMonthFromStore);
  }, [selectedMonthFromStore]);

  const monthKey = useMemo(() => {
    // Keep existing dropdown UI intact; map labels to real month keys.
    if (selectedMonth === 'april-2026') return '2026-04';
    if (selectedMonth === 'march-2026') return '2026-03';
    if (selectedMonth === 'february-2026') return '2026-02';
    if (selectedMonth === 'january-2026') return '2026-01';
    if (selectedMonth === 'december-2025') return '2025-12';
    if (selectedMonth === 'november-2025') return '2025-11';
    return state.currentMonthKey;
  }, [selectedMonth, state.currentMonthKey]);

  // Sync monthKey into store so all derived UI updates together.
  useEffect(() => {
    setMonthKey(monthKey);
  }, [monthKey, setMonthKey]);

  return (
    <div className="overview-grid">
      {/* Figma 87:38 – Left card: pt-24 px-24, no bottom padding */}
      <Card className="overview-left">
        {/* Figma 87:39 – responsive gap between top content and day grid */}
        <div className="gap-hero" style={{ display: 'flex', flexDirection: 'column' }}>
          {/* Figma 87:40 – Top container: fixed 247px, absolute positioning inside */}
          <div className="hero-top-section" style={{ position: 'relative', height: 247, width: '100%' }}>
            {/* Figma 87:41 – Header row at top:0, h:53 */}
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 53, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
              <Dropdown
                options={monthOptions}
                value={selectedMonth}
                onChange={setSelectedMonth}
                ariaLabel="Select month"
                triggerWidth={160}
              />

              <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                {demoMode && (
                  <button
                    className="btn-secondary"
                    onClick={reset}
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
                    Reset demo
                  </button>
                )}

                <button
                  className="btn-primary"
                  onClick={() => setModalOpen(true)}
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
                  Add expense
                </button>
              </div>
            </div>

            {/* Figma 87:51 – Hero at top:133, h:128 */}
            <div style={{ position: 'absolute', top: 133, left: 0, right: 0, height: 128 }}>
              <div className="hero-amount-row">
                <RollingNumber
                  value={safeNumber(derived.totalSpent)}
                  format={formatEuro}
                  className="hero-amount"
                  durationSeconds={overviewMotion.heroNumberDuration}
                />

                <motion.div
                  className="hero-badge"
                  initial={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : {
                          delay: 0.38,
                          duration: 0.9,
                          ease: [0.39, 0.575, 0.565, 1],
                        }
                  }
                >
                  <span style={{ fontWeight: 500, fontSize: 14, lineHeight: '21px', letterSpacing: '0.14px', color: '#982020', whiteSpace: 'nowrap' }}>
                    +5.1% last month
                  </span>
                </motion.div>
              </div>
            </div>
          </div>

          {/* Figma 83:40 – Bottom Content: Day grid */}
          <DayGrid currentDay={state.currentDay} totalDays={state.totalDays} />
        </div>
      </Card>

      {/* Right card: 404px (Figma 82:94) */}
      <Card className="overview-right" verticalCenter>
        {/* Figma 82:95 – responsive gap between title and bars */}
        <div
          className="gap-section"
          style={{ display: 'flex', flexDirection: 'column', width: '100%', height: 523 }}
        >
          <p style={{ margin: 0, fontWeight: 500, fontSize: 18, lineHeight: '27px', letterSpacing: '0.36px', color: colors.primary }}>
            Categories
          </p>

          <div className="category-list">
            {derived.categories.map((cat, i) => (
              <ProgressBar
                key={cat.name}
                category={cat}
                rowIndex={i}
                baseDelaySeconds={overviewMotion.categoriesStartDelay}
                rowStaggerSeconds={overviewMotion.categoryRowStagger}
              />
            ))}
          </div>
        </div>
      </Card>

      <AddExpenseModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={(e) =>
          addExpense({
            amount: e.amount,
            category: e.category,
            description: e.description,
            date: e.date,
          })
        }
      />
    </div>
  );
}
