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

export interface ApiError {
  detail: string;
}
