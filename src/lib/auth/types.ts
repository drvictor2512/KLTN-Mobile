import type { TokenPair } from '@/lib/api/token-storage';

export type UserRole = 'USER' | 'ADMIN';

export interface CurrentUser {
  id: string;
  email: string;
  phone: string | null;
  avatarUrl: string | null;
  fullName: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse extends TokenPair {
  tokenType: 'Bearer';
  user: CurrentUser;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload extends LoginPayload {
  fullName: string;
  phone?: string;
}

export interface RegistrationPendingResponse {
  message: string;
  expiresAt: string;
  resendAvailableAt: string;
}

export interface VerifyRegistrationPayload {
  email: string;
  otp: string;
}

export interface ResendRegistrationOtpPayload {
  email: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}
