import { Card } from '../components/Card';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { MOTION_EASE_SOFT, motionDurations } from '../motionTokens';
import { useDemoStore } from '../demo/demoStore';
import type { Expense } from '../demo/types';

/**
 * Figma: App-Gastos → My Money Story (node 226:33)
 * https://www.figma.com/design/qk7tZqZcZzNmaT6TxYjXWL/App-Gastos?node-id=226-33
 */
type SummaryTxn = {
  id: string;
  title: string;
  subtitle: string;
  amount: string;
  dotColor: string;
};

const categoryDot: Record<string, string> = {
  Food: '#19c85b',
  Leisure: '#d97af5',
  Fitness: '#ff7a00',
  Transportation: '#4a86f0',
};

function formatEuro(amount: number) {
  return `${amount.toFixed(2)}€`;
}

/** Hidden on Summary only (also avoids stale `dist/` bundles still bundling old mock data). */
const SUMMARY_HIDDEN_DESCRIPTIONS = new Set([
  'Yoga class',
  'Coffee & pastries',
  'Train ticket',
  'Supermarket',
]);

function toSummaryTxn(expenses: Expense[]) {
  return expenses
    .filter((e) => !SUMMARY_HIDDEN_DESCRIPTIONS.has(e.description))
    .map((e): SummaryTxn => ({
      id: e.id,
      title: e.description.replace(/^\w/, (c) => c.toUpperCase()),
      subtitle: `${e.category} · ${e.date}`,
      amount: formatEuro(e.amount),
      dotColor: categoryDot[e.category] ?? '#737373',
    }));
}

export function Summary() {
  const reduceMotion = useReducedMotion();
  const [query, setQuery] = useState('');
  const { derived } = useDemoStore();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const txns = toSummaryTxn(derived.recentTransactions);
    if (!q) return txns;
    return txns.filter((t) => `${t.title} ${t.subtitle} ${t.amount}`.toLowerCase().includes(q));
  }, [query, derived.recentTransactions]);

  // Remove the first 2 items (most recent) and the last 5 items from the rendered list.
  const visibleTxns = useMemo(() => {
    return filtered.slice(2, -5);
  }, [filtered]);

  return (
    <div className="summary-page">
      <Card className="summary-card">
        <div className="summary-card-inner">
          <div className="summary-toolbar">
            <div className="summary-search-wrapper">
              <svg className="summary-search-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
                <circle cx="11" cy="11" r="6" stroke="#737373" strokeWidth="1.5" />
                <path d="M16 16L20 20" stroke="#737373" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <label className="visually-hidden" htmlFor="summary-search">
                Search transactions
              </label>
              <input
                id="summary-search"
                className="ds-input summary-search-input"
                type="text"
                inputMode="search"
                enterKeyHint="search"
                placeholder="Search transactions"
                autoComplete="off"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            <button type="button" className="btn-secondary summary-filters-btn">
              Filters
            </button>
          </div>

          <div className="summary-body">
            <h2 className="summary-section-title">
              Last transactions
            </h2>

            <LayoutGroup>
              <motion.ul className="summary-txn-list" layout>
                <AnimatePresence initial={false}>
                  {visibleTxns.map((txn, idx) => (
                    <motion.li
                      key={txn.id}
                      className="summary-txn-row"
                      layout
                      initial={reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: -4 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={
                        reduceMotion
                          ? { duration: 0 }
                          : {
                              duration: motionDurations.reveal,
                              ease: MOTION_EASE_SOFT,
                              delay: query ? 0 : Math.min(idx * 0.04, 0.2),
                            }
                      }
                    >
                      <div className="summary-txn-left">
                        <span className="summary-txn-dot" style={{ backgroundColor: txn.dotColor }} aria-hidden />
                        <div className="summary-txn-text">
                          <p className="summary-txn-title">{txn.title}</p>
                          <p className="summary-txn-subtitle">{txn.subtitle}</p>
                        </div>
                      </div>
                      <p className="summary-txn-amount">{txn.amount}</p>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </motion.ul>
            </LayoutGroup>
          </div>
        </div>
      </Card>
    </div>
  );
}
