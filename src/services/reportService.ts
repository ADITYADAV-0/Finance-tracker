import api from './api';
import type { ApiResponse, DashboardData, MonthlyData, CategoryBreakdown, Statistics } from '@/types';

export const reportService = {
  getDashboard: async (period?: string): Promise<DashboardData> => {
    const params = period ? `?period=${period}` : '';
    const response = await api.get<ApiResponse<DashboardData>>(`/reports/dashboard${params}`);
    return response.data.data;
  },

  getMonthly: async (months?: number): Promise<MonthlyData[]> => {
    const params = months ? `?months=${months}` : '';
    const response = await api.get<ApiResponse<MonthlyData[]>>(`/reports/monthly${params}`);
    return response.data.data;
  },

  getCategoryBreakdown: async (period?: string): Promise<{ categories: CategoryBreakdown[]; total: number }> => {
    const params = period ? `?period=${period}` : '';
    const response = await api.get<ApiResponse<{ categories: CategoryBreakdown[]; total: number }>>(`/reports/category${params}`);
    return response.data.data;
  },

  getStatistics: async (period?: string): Promise<Statistics> => {
    const params = period ? `?period=${period}` : '';
    const response = await api.get<ApiResponse<Statistics>>(`/reports/statistics${params}`);
    return response.data.data;
  },
};
