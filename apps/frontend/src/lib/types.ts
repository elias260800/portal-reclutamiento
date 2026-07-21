export type UserRole = 'candidato' | 'reclutador';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  phone?: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export interface UserProfileUpdate {
  full_name?: string;
  role?: UserRole;
  phone?: string;
  avatar_url?: string;
}

export type EmploymentType = 'tiempo_completo' | 'medio_tiempo' | 'contrato' | 'remoto';
export type VacancyStatus = 'borrador' | 'publicada' | 'cerrada';

export interface Vacancy {
  id: string;
  title: string;
  description: string;
  requirements: string;
  location?: string;
  salary_min?: number;
  salary_max?: number;
  employment_type: EmploymentType;
  status: VacancyStatus;
  recruiter_id: string;
  recruiter?: UserProfile;
  created_at: string;
  updated_at: string;
}

export interface VacancyCreateInput {
  title: string;
  description: string;
  requirements: string;
  location?: string;
  salary_min?: number;
  salary_max?: number;
  employment_type: EmploymentType;
  status: VacancyStatus;
}

export interface VacancyUpdateInput {
  title?: string;
  description?: string;
  requirements?: string;
  location?: string;
  salary_min?: number;
  salary_max?: number;
  employment_type?: EmploymentType;
  status?: VacancyStatus;
}

export interface VacancyListResponse {
  items: Vacancy[];
  total: number;
  page: number;
  size: number;
  pages: number;
}

export interface ApiError {
  detail: string;
}
