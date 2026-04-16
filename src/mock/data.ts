export interface Category {
  name: string;
  amount: number;
  percent: number;
  color: string;
  /** Fill width as % of bar – now matches the displayed percentage */
  fillPercent: number;
  trackColor: string;
}

export const currentMonth = 'April 2026';
export const totalDays = 31;
export const currentDay = 6;

export const totalSpent = 1887.32;
export const monthDelta = '+5.1% last month';

/** Category breakdown — amounts sum to totalSpent, bars sized by % */
export const categories: Category[] = [
  { name: 'Food',           amount: 849.29, percent: 45, color: '#19c85b', fillPercent: 45, trackColor: '#f5f5f5' },
  { name: 'Leisure',        amount: 471.83, percent: 25, color: '#d97af5', fillPercent: 25, trackColor: '#f5f5f5' },
  { name: 'Fitness',        amount: 377.47, percent: 20, color: '#ff7a00', fillPercent: 20, trackColor: '#f5f5f5' },
  { name: 'Transportation', amount: 188.73, percent: 10, color: '#4a86f0', fillPercent: 10, trackColor: '#f5f5f5' },
];

/** Figma 82:24 – 31 dots across 3 rows (12 + 12 + 7) */
export const DOT_ROWS = [12, 12, 7] as const;

export interface Expense {
  id: string;
  date: string;
  description: string;
  category: string;
  amount: number;
}

export const recentExpenses: Expense[] = [
  { id: '1', date: '2026-04-06', description: 'Gym membership', category: 'Fitness', amount: 49.99 },
  { id: '2', date: '2026-04-05', description: 'Grocery run', category: 'Food', amount: 62.15 },
  { id: '3', date: '2026-04-05', description: 'Cinema tickets', category: 'Leisure', amount: 24.0 },
  { id: '4', date: '2026-04-04', description: 'Bus pass', category: 'Transportation', amount: 40.0 },
  { id: '5', date: '2026-04-03', description: 'Protein powder', category: 'Fitness', amount: 34.5 },
  { id: '6', date: '2026-04-03', description: 'Restaurant dinner', category: 'Food', amount: 58.0 },
];

export const monthlySummary = {
  averageDaily: totalSpent / currentDay,
  projectedTotal: (totalSpent / currentDay) * totalDays,
  highestCategory: 'Food',
  lowestCategory: 'Transportation',
};

/** Figma 103:25 – History page monthly rows */
export interface MonthlyRow {
  month: string;
  amount: number;
  delta: string;
  deltaType: 'increase' | 'decrease';
  hasBorder: boolean;
}

export const historyYear = 2026;

export const historyMonthlyRows: MonthlyRow[] = [
  { month: 'March',    amount: 1834.60, delta: '+5.1% last month',  deltaType: 'increase', hasBorder: true },
  { month: 'February', amount: 1923.45, delta: '-6.0% last month',  deltaType: 'decrease', hasBorder: true },
  { month: 'January',  amount: 2045.78, delta: '+14.2% last month', deltaType: 'increase', hasBorder: true },
  { month: 'December', amount: 2234.90, delta: '+27.2% last month', deltaType: 'increase', hasBorder: true },
  { month: 'November', amount: 1756.32, delta: '-7.1% last month',  deltaType: 'decrease', hasBorder: false },
];

