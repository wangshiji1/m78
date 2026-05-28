import { create } from 'zustand';
import type { User, Resume, Position, MatchResult, DashboardStats } from '../../shared/types';

interface AppState {
  user: User | null;
  isAuthenticated: boolean;
  dashboardStats: DashboardStats | null;
  resumes: Resume[];
  positions: Position[];
  matchResults: MatchResult[];
  loading: boolean;
  notification: { type: 'success' | 'error' | 'info'; message: string } | null;

  setUser: (user: User | null) => void;
  setAuthenticated: (value: boolean) => void;
  setDashboardStats: (stats: DashboardStats | null) => void;
  setResumes: (resumes: Resume[]) => void;
  setPositions: (positions: Position[]) => void;
  setMatchResults: (results: MatchResult[]) => void;
  setLoading: (value: boolean) => void;
  showNotification: (type: 'success' | 'error' | 'info', message: string) => void;
  clearNotification: () => void;
  logout: () => void;
}

export const useStore = create<AppState>((set) => ({
  user: null,
  isAuthenticated: false,
  dashboardStats: null,
  resumes: [],
  positions: [],
  matchResults: [],
  loading: false,
  notification: null,

  setUser: (user) => set({ user }),
  setAuthenticated: (value) => set({ isAuthenticated: value }),
  setDashboardStats: (stats) => set({ dashboardStats: stats }),
  setResumes: (resumes) => set({ resumes }),
  setPositions: (positions) => set({ positions }),
  setMatchResults: (results) => set({ matchResults: results }),
  setLoading: (value) => set({ loading: value }),
  showNotification: (type, message) => set({ notification: { type, message } }),
  clearNotification: () => set({ notification: null }),
  logout: () => set({ user: null, isAuthenticated: false }),
}));
