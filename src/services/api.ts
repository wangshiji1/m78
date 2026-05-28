import axios from 'axios';
import type {
  User,
  Resume,
  Position,
  MatchResult,
  DashboardStats,
  SearchResult,
  LoginRequest,
  LoginResponse,
  ApiResponse,
  SearchFilters,
  ComplianceCheckResult,
  ExportOptions
} from '../../shared/types';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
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
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const res = await api.post<ApiResponse<LoginResponse>>('/auth/login', data);
    return res.data.data!;
  },
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
  getCurrentUser: (): User | null => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },
  setAuth: (token: string, user: User) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  },
  isAuthenticated: (): boolean => {
    return !!localStorage.getItem('token');
  }
};

export const dashboardAPI = {
  getStats: async (): Promise<DashboardStats> => {
    const res = await api.get<ApiResponse<DashboardStats>>('/dashboard/stats');
    return res.data.data!;
  }
};

export const resumesAPI = {
  getList: async (page: number = 1, pageSize: number = 10, status?: string): Promise<{ list: Resume[]; total: number }> => {
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('pageSize', pageSize.toString());
    if (status) params.append('status', status);
    
    const res = await api.get<ApiResponse<{ list: Resume[]; total: number }>>(`/resumes?${params.toString()}`);
    return res.data.data!;
  },
  
  getById: async (id: string): Promise<Resume> => {
    const res = await api.get<ApiResponse<Resume>>(`/resumes/${id}`);
    return res.data.data!;
  },
  
  upload: async (files: File[]): Promise<Resume[]> => {
    const formData = new FormData();
    files.forEach(file => formData.append('files', file));
    
    const res = await api.post<ApiResponse<Resume[]>>('/resumes/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data.data!;
  },
  
  extract: async (id: string): Promise<Resume> => {
    const res = await api.post<ApiResponse<Resume>>(`/resumes/${id}/extract`);
    return res.data.data!;
  },
  
  update: async (id: string, data: Partial<Resume>): Promise<Resume> => {
    const res = await api.put<ApiResponse<Resume>>(`/resumes/${id}`, data);
    return res.data.data!;
  },
  
  delete: async (id: string): Promise<void> => {
    await api.delete(`/resumes/${id}`);
  }
};

export const positionsAPI = {
  getList: async (status?: string): Promise<Position[]> => {
    const params = status ? `?status=${status}` : '';
    const res = await api.get<ApiResponse<Position[]>>(`/positions${params}`);
    return res.data.data!;
  },
  
  getById: async (id: string): Promise<Position> => {
    const res = await api.get<ApiResponse<Position>>(`/positions/${id}`);
    return res.data.data!;
  },
  
  create: async (data: Omit<Position, 'id' | 'creatorId' | 'createdAt' | 'status'>): Promise<Position> => {
    const res = await api.post<ApiResponse<Position>>('/positions', data);
    return res.data.data!;
  },
  
  update: async (id: string, data: Partial<Position>): Promise<Position> => {
    const res = await api.put<ApiResponse<Position>>(`/positions/${id}`, data);
    return res.data.data!;
  },
  
  delete: async (id: string): Promise<void> => {
    await api.delete(`/positions/${id}`);
  }
};

export const matchAPI = {
  runMatch: async (positionId: string): Promise<MatchResult[]> => {
    const res = await api.post<ApiResponse<MatchResult[]>>(`/match/${positionId}`);
    return res.data.data!;
  },
  
  getResults: async (positionId: string): Promise<{ list: MatchResult[]; total: number }> => {
    const res = await api.get<ApiResponse<{ list: MatchResult[]; total: number }>>(`/match/${positionId}/results`);
    return res.data.data!;
  }
};

export const searchAPI = {
  search: async (keyword: string, filters?: SearchFilters): Promise<SearchResult> => {
    const params = new URLSearchParams();
    if (keyword) params.append('keyword', keyword);
    if (filters?.skills?.length) params.append('skills', filters.skills.join(','));
    if (filters?.education) params.append('education', filters.education);
    if (filters?.experienceMin) params.append('experienceMin', filters.experienceMin.toString());
    
    const res = await api.get<ApiResponse<SearchResult>>(`/search?${params.toString()}`);
    return res.data.data!;
  }
};

export const complianceAPI = {
  check: async (resumeId: string): Promise<ComplianceCheckResult> => {
    const res = await api.post<ApiResponse<ComplianceCheckResult>>(`/compliance/${resumeId}/check`);
    return res.data.data!;
  },
  
  getResult: async (resumeId: string): Promise<ComplianceCheckResult> => {
    const res = await api.get<ApiResponse<ComplianceCheckResult>>(`/compliance/${resumeId}`);
    return res.data.data!;
  },
  
  batchCheck: async (resumeIds?: string[]): Promise<{ results: { resumeId: string; result: ComplianceCheckResult | null }[]; total: number }> => {
    const res = await api.post<ApiResponse<{ results: { resumeId: string; result: ComplianceCheckResult | null }[]; total: number }>>('/compliance/batch', { resumeIds });
    return res.data.data!;
  }
};

export const exportAPI = {
  getFields: async (): Promise<{ key: string; label: string }[]> => {
    const res = await api.get<ApiResponse<{ key: string; label: string }[]>>('/export/fields');
    return res.data.data!;
  },
  
  exportResumes: async (options: ExportOptions): Promise<void> => {
    const res = await api.post('/export/resumes', options, {
      responseType: 'blob'
    });
    
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    
    const disposition = res.headers['content-disposition'];
    const filenameMatch = disposition?.match(/filename="?([^"]+)"?/);
    link.download = filenameMatch ? filenameMatch[1] : `resumes_export.${options.format}`;
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }
};

export default api;
