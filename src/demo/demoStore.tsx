import { createContext, useCallback, useContext, useMemo, useReducer } from 'react';
import type { CategoryName, CategoryStat, Expense, MonthlyRow } from './types';

type DemoState = {
  seedId: string;
  totalDays: number;
  currentDay: number;
  currentMonthKey: string; // YYYY-MM
  transactions: Expense[];
  nextId: number;
};

type DemoAction =
  | { type: 'add_expense'; expense: Omit<Expense, 'id'> }
  | { type: 'reset' }
  | { type: 'set_month'; monthKey: string };

const CATEGORY_COLORS: Record<CategoryName, string> = {
  Food: '#19c85b',
  Leisure: '#d97af5',
  Fitness: '#ff7a00',
  Transportation: '#4a86f0',
};

const TRACK_COLOR = '#f5f5f5';

const SEED_ID = 'demo-seed-v1';

/** Canonical April 2026 demo month — totals 1887.32€ (matches original UI). */
const APRIL_2026_TRANSACTIONS: Expense[] = [
  { id: '101', date: '2026-04-06', description: 'Grocery shopping', category: 'Food', amount: 182.15 },
  { id: '102', date: '2026-04-06', description: 'Cinema tickets', category: 'Leisure', amount: 54.0 },
  { id: '103', date: '2026-04-05', description: 'Restaurant dinner', category: 'Food', amount: 267.14 },
  { id: '104', date: '2026-04-05', description: 'Gym membership', category: 'Fitness', amount: 199.99 },
  { id: '105', date: '2026-04-04', description: 'Bus pass', category: 'Transportation', amount: 88.73 },
  { id: '106', date: '2026-04-04', description: 'Coffee shop', category: 'Food', amount: 60.0 },
  { id: '107', date: '2026-04-03', description: 'Streaming subscription', category: 'Leisure', amount: 89.83 },
  { id: '108', date: '2026-04-03', description: 'Protein powder', category: 'Fitness', amount: 177.48 },
  { id: '109', date: '2026-04-02', description: 'Concert tickets', category: 'Leisure', amount: 328.0 },
  { id: '110', date: '2026-04-02', description: 'Taxi rides', category: 'Transportation', amount: 100.0 },
  { id: '111', date: '2026-04-01', description: 'Weekly groceries', category: 'Food', amount: 340.0 },
];

/** Clone the April set into other months so Overview/History always have non‑empty demo data. */
function cloneTransactionsToMonth(txns: Expense[], yyyyMm: string, idPrefix: string): Expense[] {
  return txns.map((t) => ({
    ...t,
    id: `${idPrefix}-${t.id}`,
    date: `${yyyyMm}-${t.date.slice(8)}`,
  }));
}

const SEED_TRANSACTIONS: Expense[] = [
  ...cloneTransactionsToMonth(APRIL_2026_TRANSACTIONS, '2026-01', 'jan'),
  ...cloneTransactionsToMonth(APRIL_2026_TRANSACTIONS, '2026-02', 'feb'),
  ...cloneTransactionsToMonth(APRIL_2026_TRANSACTIONS, '2026-03', 'mar'),
  ...APRIL_2026_TRANSACTIONS,
];

const SEED_STATE: DemoState = {
  seedId: SEED_ID,
  totalDays: 31,
  currentDay: 6,
  currentMonthKey: '2026-04',
  nextId: 1000,
  transactions: SEED_TRANSACTIONS,
};

function monthKeyFromDate(date: string) {
  return date.slice(0, 7);
}

function prevMonthKey(monthKey: string) {
  const [y, m] = monthKey.split('-').map((v) => Number(v));
  const d = new Date(Date.UTC(y, m - 1, 1));
  d.setUTCMonth(d.getUTCMonth() - 1);
  const yy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  return `${yy}-${mm}`;
}

function formatMonthName(monthKey: string) {
  const [y, m] = monthKey.split('-').map((v) => Number(v));
  const d = new Date(Date.UTC(y, m - 1, 1));
  return d.toLocaleString('en-US', { month: 'long', timeZone: 'UTC' });
}

function formatDelta(cur: number, prev: number) {
  if (prev <= 0) return '+0.0% last month';
  const pct = ((cur - prev) / prev) * 100;
  const sign = pct >= 0 ? '+' : '';
  return `${sign}${pct.toFixed(1)}% last month`;
}

function safeAmount(value: unknown) {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : 0;
}

function isValidIsoDate(date: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(date);
}

function sumAmounts(expenses: Expense[]) {
  return expenses.reduce((acc, e) => acc + safeAmount(e.amount), 0);
}

function roundPercents(raw: Array<{ name: CategoryName; amount: number }>, total: number) {
  const base = raw.map((r) => ({ ...r, percent: total <= 0 ? 0 : Math.round((r.amount / total) * 100) }));
  const sum = base.reduce((acc, r) => acc + r.percent, 0);
  if (sum === 100 || total <= 0) return base;
  // Adjust the largest bucket to make totals sum to 100.
  const idx = base.reduce((best, r, i) => (r.amount > base[best].amount ? i : best), 0);
  base[idx] = { ...base[idx], percent: base[idx].percent + (100 - sum) };
  return base;
}

function deriveForMonth(state: DemoState, monthKey: string) {
  const txns = state.transactions
    .filter((t) => monthKeyFromDate(t.date) === monthKey)
    .slice()
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.id < b.id ? 1 : -1));

  const totalSpent = sumAmounts(txns);

  const byCat: Record<CategoryName, number> = {
    Food: 0,
    Leisure: 0,
    Fitness: 0,
    Transportation: 0,
  };
  for (const t of txns) byCat[t.category] += safeAmount(t.amount);

  const raw = (Object.keys(byCat) as CategoryName[]).map((name) => ({ name, amount: byCat[name] }));
  const withPercents = roundPercents(raw, totalSpent);

  const categories: CategoryStat[] = withPercents.map(({ name, amount, percent }) => ({
    name,
    amount,
    percent,
    fillPercent: percent,
    color: CATEGORY_COLORS[name],
    trackColor: TRACK_COLOR,
  }));

  const prevKey = prevMonthKey(monthKey);
  const prevTotal = sumAmounts(state.transactions.filter((t) => monthKeyFromDate(t.date) === prevKey));
  const monthDelta = formatDelta(totalSpent, prevTotal);

  return { txns, totalSpent, categories, monthDelta };
}

function deriveHistory(state: DemoState, year: number): MonthlyRow[] {
  const monthTotals = new Map<string, number>();
  for (const t of state.transactions) {
    const mk = monthKeyFromDate(t.date);
    const y = Number(mk.slice(0, 4));
    if (y !== year) continue;
    monthTotals.set(mk, (monthTotals.get(mk) ?? 0) + safeAmount(t.amount));
  }

  const monthKeys = [...monthTotals.keys()].sort((a, b) => (a < b ? 1 : -1)).slice(0, 5);
  // If the year has fewer months, pad with prior months for a stable demo layout.
  while (monthKeys.length < 5) {
    const last = monthKeys[monthKeys.length - 1] ?? `${year}-01`;
    monthKeys.push(prevMonthKey(last));
  }

  return monthKeys.map((mk, idx) => {
    const amount = monthTotals.get(mk) ?? 0;
    const prev = monthTotals.get(prevMonthKey(mk)) ?? 0;
    const delta = formatDelta(amount, prev);
    const deltaType = amount - prev >= 0 ? 'increase' : 'decrease';
    return { month: formatMonthName(mk), amount, delta, deltaType, hasBorder: idx !== monthKeys.length - 1 };
  });
}

function reducer(state: DemoState, action: DemoAction): DemoState {
  switch (action.type) {
    case 'add_expense': {
      const id = String(state.nextId);
      const next: Expense = {
        id,
        ...action.expense,
        amount: safeAmount(action.expense.amount),
        date: isValidIsoDate(action.expense.date) ? action.expense.date : new Date().toISOString().slice(0, 10),
        description: String(action.expense.description ?? '').trim(),
      };
      const nextMonthKey = monthKeyFromDate(next.date);
      return {
        ...state,
        nextId: state.nextId + 1,
        transactions: [next, ...state.transactions],
        currentMonthKey: nextMonthKey,
      };
    }
    case 'reset':
      return { ...SEED_STATE, seedId: SEED_ID };
    case 'set_month':
      if (state.currentMonthKey === action.monthKey) return state;
      return { ...state, currentMonthKey: action.monthKey };
    default:
      return state;
  }
}

type DemoStore = {
  state: DemoState;
  demoMode: boolean;
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  reset: () => void;
  setMonthKey: (monthKey: string) => void;
  derived: {
    totalSpent: number;
    monthDelta: string;
    categories: CategoryStat[];
    recentTransactions: Expense[];
    historyRowsForYear: (year: number) => MonthlyRow[];
  };
};

const DemoStoreContext = createContext<DemoStore | null>(null);

export function DemoStoreProvider({ children, demoMode }: { children: React.ReactNode; demoMode: boolean }) {
  const [state, dispatch] = useReducer(reducer, SEED_STATE);

  const addExpense = useCallback((expense: Omit<Expense, 'id'>) => {
    dispatch({ type: 'add_expense', expense });
  }, []);

  const reset = useCallback(() => {
    dispatch({ type: 'reset' });
  }, []);

  const setMonthKey = useCallback((monthKey: string) => {
    dispatch({ type: 'set_month', monthKey });
  }, []);

  const derived = useMemo(() => {
    const { txns, totalSpent, categories, monthDelta } = deriveForMonth(state, state.currentMonthKey);
    return {
      totalSpent,
      monthDelta,
      categories,
      recentTransactions: txns,
      historyRowsForYear: (year: number) => deriveHistory(state, year),
    };
  }, [state]);

  const store: DemoStore = useMemo(
    () => ({
      state,
      demoMode,
      addExpense,
      reset,
      setMonthKey,
      derived,
    }),
    [state, demoMode, derived, addExpense, reset, setMonthKey],
  );

  return <DemoStoreContext.Provider value={store}>{children}</DemoStoreContext.Provider>;
}

export function useDemoStore() {
  const ctx = useContext(DemoStoreContext);
  if (!ctx) throw new Error('useDemoStore must be used within DemoStoreProvider');
  return ctx;
}

