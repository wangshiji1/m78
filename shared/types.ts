export interface User {
  id: string;
  username: string;
  name: string;
  role: 'admin' | 'hr' | 'manager';
  email: string;
}

export type FileType = 'pdf' | 'docx' | 'image';
export type ResumeStatus = 'uploaded' | 'parsing' | 'extracted' | 'error' | 'flagged';

export interface Education {
  id: string;
  school: string;
  degree: string;
  major: string;
  startDate: string;
  endDate: string;
}

export interface WorkExperience {
  id: string;
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  description: string;
}

export interface ExtractedData {
  id: string;
  name: string;
  phone: string;
  email: string;
  gender?: string;
  age?: number;
  education: Education[];
  workExperience: WorkExperience[];
  skills: string[];
  certifications?: string[];
  expectedSalary?: string;
  currentSalary?: string;
  currentCity?: string;
  summary?: string;
}

export interface ComplianceIssue {
  type: 'education' | 'work' | 'skill' | 'basic';
  severity: 'high' | 'medium' | 'low';
  message: string;
  field?: string;
  suggestion?: string;
}

export interface ComplianceCheckResult {
  resumeId: string;
  issues: ComplianceIssue[];
  overallScore: number;
  overallStatus: 'pass' | 'warning' | 'fail';
  checkedAt: string;
}

export interface MatchWeights {
  education: number;
  experience: number;
  skills: number;
  major: number;
  salary: number;
  location: number;
}

export interface PositionRequirements {
  minEducation: string;
  minExperience: number;
  requiredSkills: string[];
  preferredSkills: string[];
  preferredMajors?: string[];
  salaryRange?: string;
  preferredLocation?: string;
  customWeights?: MatchWeights;
}

export interface Position {
  id: string;
  creatorId: string;
  title: string;
  department: string;
  jobDescription: string;
  requirements: PositionRequirements;
  status: 'active' | 'closed';
  createdAt: string;
}

export interface DimensionScores {
  education: number;
  experience: number;
  skills: number;
  major?: number;
  salary?: number;
  location?: number;
  skillsMatch: string[];
}

export interface MatchResult {
  id: string;
  positionId: string;
  resumeId: string;
  resume?: Resume;
  totalScore: number;
  dimensionScores: DimensionScores;
  rank: number;
  createdAt: string;
}

export interface DashboardStats {
  totalResumes: number;
  todayNew: number;
  matchingRate: number;
  processing: number;
  weeklyTrend: { date: string; count: number }[];
  recentResumes: Resume[];
  positionStats: { title: string; count: number }[];
  flaggedCount: number;
}

export interface SearchFilters {
  keyword?: string;
  skills?: string[];
  education?: string;
  experienceMin?: number;
  complianceStatus?: 'all' | 'pass' | 'warning' | 'fail';
}

export interface SearchResult {
  results: Resume[];
  total: number;
  highlights: Record<string, string[]>;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface ExportOptions {
  format: 'csv' | 'xlsx';
  includeFields: string[];
  filters?: {
    status?: string;
    positionId?: string;
    minScore?: number;
  };
}
