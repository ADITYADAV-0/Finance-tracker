import api from './api';
import type { ApiResponse, Category } from '@/types';

export interface CategoryFormData {
  name: string;
  type: 'Income' | 'Expense';
  icon?: string;
}

export const categoryService = {
  getAll: async (type?: string): Promise<Category[]> => {
    const params = type ? `?type=${type}` : '';
    const response = await api.get<ApiResponse<Category[]>>(`/categories${params}`);
    return response.data.data;
  },

  create: async (data: CategoryFormData): Promise<Category> => {
    const response = await api.post<ApiResponse<Category>>('/categories', data);
    return response.data.data;
  },

  update: async (id: string, data: Partial<CategoryFormData>): Promise<Category> => {
    const response = await api.put<ApiResponse<Category>>(`/categories/${id}`, data);
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete<ApiResponse<void>>(`/categories/${id}`);
  },
};
