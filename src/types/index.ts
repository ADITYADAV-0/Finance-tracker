export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface Transaction {
  _id: string;
  userId: string;
  title: string;
  amount: number;
  category: string;
  transactionType: 'Income' | 'Expense';
  date: string;
  notes?: string;
  createdAt: string;
}

export interface Category {
  _id: string;
  userId: string;
  name: string;
  type: 'Income' | 'Expense';
  isDefault: boolean;
  icon: string;
  createdAt: string;
}

export interface SummaryData {
  totalIncome: number;
  totalExpenses: number;
  currentBalance: number;
  transactionCount: number;
}

export interface CategoryBreakdown {
  name: string;
  amount: number;
  percentage?: string;
}

export interface MonthlyData {
  month: string;
  income: number;
  expense: number;
}

export interface Statistics {
  highestExpense: {
    title: string;
    amount: number;
    category: string;
    date: string;
  } | null;
  highestIncome: {
    title: string;
    amount: number;
    category: string;
    date: string;
  } | null;
  averageMonthlySpending: number;
  averageMonthlyIncome: number;
}

export interface DashboardData {
  summary: SummaryData;
  categoryBreakdown: CategoryBreakdown[];
  recentTransactions: Transaction[];
}

export interface PaginationData {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  errors?: Record<string, string>;
}

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  message: string;
}

export type Theme = 'light' | 'dark';
