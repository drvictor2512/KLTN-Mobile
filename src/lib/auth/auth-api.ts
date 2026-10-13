import { apiClient, unauthenticatedApiClient } from '@/lib/api/api-client';

import type {
  AuthResponse,
  ChangePasswordPayload,
  CurrentUser,
  LoginPayload,
  RegisterPayload,
  RegistrationPendingResponse,
  ResendRegistrationOtpPayload,
  VerifyRegistrationPayload,
} from './types';

export async function login(payload: LoginPayload): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>('/auth/login', payload);
  return data;
}

export async function register(
  payload: RegisterPayload,
): Promise<RegistrationPendingResponse> {
  const { data } =
    await unauthenticatedApiClient.post<RegistrationPendingResponse>(
      '/auth/register',
      payload,
    );
  return data;
}

export async function verifyRegistration(
  payload: VerifyRegistrationPayload,
): Promise<AuthResponse> {
  const { data } = await unauthenticatedApiClient.post<AuthResponse>(
    '/auth/register/verify',
    payload,
  );
  return data;
}

export async function resendRegistrationOtp(
  payload: ResendRegistrationOtpPayload,
): Promise<RegistrationPendingResponse> {
  const { data } =
    await unauthenticatedApiClient.post<RegistrationPendingResponse>(
      '/auth/register/otp/resend',
      payload,
    );
  return data;
}

export async function logout(): Promise<void> {
  await apiClient.post('/auth/logout');
}

export async function changePassword(payload: ChangePasswordPayload): Promise<void> {
  await apiClient.post('/auth/change-password', payload);
}

export async function getCurrentUser(): Promise<CurrentUser> {
  const { data } = await apiClient.get<CurrentUser>('/users/me');
  return data;
}
