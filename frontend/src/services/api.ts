import axios, { AxiosError } from 'axios';
import type {
  ApiResponse,
  CreateLeadInput,
  Lead,
  LeadFilters,
  LoginInput,
  RegisterInput,
  UpdateLeadInput,
  User,
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiResponse>) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ApiResponse | undefined;
    if (data?.errors?.length) {
      return data.errors.map((e) => e.message).join(', ');
    }
    return data?.message || error.message || 'An unexpected error occurred';
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'An unexpected error occurred';
};

export const authApi = {
  login: async (input: LoginInput) => {
    const { data } = await api.post<ApiResponse<{ user: User; token: string }>>(
      '/auth/login',
      input
    );
    return data;
  },

  register: async (input: RegisterInput) => {
    const { data } = await api.post<ApiResponse<{ user: User; token: string }>>(
      '/auth/register',
      input
    );
    return data;
  },

  getProfile: async () => {
    const { data } = await api.get<ApiResponse<User>>('/auth/profile');
    return data;
  },
};

export const leadsApi = {
  getAll: async (filters: LeadFilters) => {
    const params: Record<string, string | number> = {
      page: filters.page,
      sort: filters.sort,
    };
    if (filters.status) params.status = filters.status;
    if (filters.source) params.source = filters.source;
    if (filters.search) params.search = filters.search;

    const { data } = await api.get<ApiResponse<Lead[]>>('/leads', { params });
    return data;
  },

  getById: async (id: string) => {
    const { data } = await api.get<ApiResponse<Lead>>(`/leads/${id}`);
    return data;
  },

  create: async (input: CreateLeadInput) => {
    const { data } = await api.post<ApiResponse<Lead>>('/leads', input);
    return data;
  },

  update: async (id: string, input: UpdateLeadInput) => {
    const { data } = await api.put<ApiResponse<Lead>>(`/leads/${id}`, input);
    return data;
  },

  delete: async (id: string) => {
    const { data } = await api.delete<ApiResponse>(`/leads/${id}`);
    return data;
  },

  exportCsv: async (filters: Omit<LeadFilters, 'page'>) => {
    const params: Record<string, string> = { sort: filters.sort };
    if (filters.status) params.status = filters.status;
    if (filters.source) params.source = filters.source;
    if (filters.search) params.search = filters.search;

    const response = await api.get('/leads/export/csv', {
      params,
      responseType: 'blob',
    });
    return response.data as Blob;
  },
};

export default api;
