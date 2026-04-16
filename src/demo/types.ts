export type CategoryName = 'Food' | 'Leisure' | 'Fitness' | 'Transportation';

export interface Expense {
  id: string;
  date: string; // YYYY-MM-DD
  description: string;
  category: CategoryName;
  amount: number;
}

export interface CategoryStat {
  name: CategoryName;
  amount: number;
  percent: number;
  color: string;
  fillPercent: number;
  trackColor: string;
}

export interface MonthlyRow {
  month: string;
  amount: number;
  delta: string;
  deltaType: 'increase' | 'decrease';
  hasBorder: boolean;
}

