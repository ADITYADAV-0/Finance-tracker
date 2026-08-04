import api from './api';
import type { ApiResponse, Transaction, PaginationData } from '@/types';

export interface TransactionFilters {
  search?: string;
  type?: 'Income' | 'Expense' | '';
  category?: string;
  startDate?: string;
  endDate?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface TransactionFormData {
  title: string;
  amount: number;
  category: string;
  transactionType: 'Income' | 'Expense';
  date: string;
  notes?: string;
}

export const transactionService = {
  getAll: async (filters: TransactionFilters = {}): Promise<{ transactions: Transaction[]; pagination: PaginationData }> => {
    const params = new URLSearchParams();
    
    if (filters.search) params.append('search', filters.search);
    if (filters.type) params.append('type', filters.type);
    if (filters.category) params.append('category', filters.category);
    if (filters.startDate) params.append('startDate', filters.startDate);
    if (filters.endDate) params.append('endDate', filters.endDate);
    if (filters.sortBy) params.append('sortBy', filters.sortBy);
    if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);
    if (filters.page) params.append('page', filters.page.toString());
    if (filters.limit) params.append('limit', filters.limit.toString());

    const response = await api.get<ApiResponse<{ transactions: Transaction[]; pagination: PaginationData }>>(`/expenses?${params}`);
    return response.data.data;
  },

  getById: async (id: string): Promise<Transaction> => {
    const response = await api.get<ApiResponse<Transaction>>(`/expenses/${id}`);
    return response.data.data;
  },

  create: async (data: TransactionFormData): Promise<Transaction> => {
    const response = await api.post<ApiResponse<Transaction>>('/expenses', data);
    return response.data.data;
  },

  update: async (id: string, data: Partial<TransactionFormData>): Promise<Transaction> => {
    const response = await api.put<ApiResponse<Transaction>>(`/expenses/${id}`, data);
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete<ApiResponse<void>>(`/expenses/${id}`);
  },
};
