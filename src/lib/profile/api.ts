import { apiClient } from '@/lib/api/api-client';
import type { CurrentUser } from '@/lib/auth/types';

export interface UpdateProfilePayload {
  fullName?: string;
  phone?: string;
}

export async function updateCurrentUser(payload: UpdateProfilePayload, signal?: AbortSignal): Promise<CurrentUser> {
  const { data } = await apiClient.patch<CurrentUser>('/users/me', payload, { signal });
  return data;
}
