import { apiClient } from '@/lib/api/api-client';
import type { CurrentUser } from '@/lib/auth/types';
import { Platform } from 'react-native';
import type { DocumentPickerAsset } from 'expo-document-picker';
import type { AxiosRequestHeaders } from 'axios';

export function avatarPayload(file: DocumentPickerAsset) {
  const size = file.file?.size ?? file.size;
  if (!size || !Number.isFinite(size) || size >= 5 * 1024 * 1024) throw new Error('Ảnh đại diện phải có dung lượng nhỏ hơn 5 MiB.');
  const declared = (file.file?.type || file.mimeType || '').toLowerCase();
  const type = declared && declared !== 'application/octet-stream' ? declared :
    ({ jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' } as Record<string, string>)[file.name.split('.').pop()?.toLowerCase() ?? ''];
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(type)) throw new Error('Chỉ chấp nhận ảnh JPEG, PNG hoặc WebP.');
  const form = new FormData();
  if (Platform.OS === 'web') {
    if (!file.file) throw new Error('Vui lòng chọn lại ảnh đại diện.');
    form.append('avatar', file.file, file.name);
  } else {
    form.append('avatar', { uri: file.uri, name: file.name, type } as unknown as Blob);
  }
  return form;
}

export async function uploadAvatar(file: DocumentPickerAsset, signal?: AbortSignal): Promise<CurrentUser> {
  const { data } = await apiClient.patch<CurrentUser>('/users/me/avatar', avatarPayload(file), {
    signal, timeout: 120000,
    ...(Platform.OS !== 'web' ? { transformRequest: [(body: FormData, headers: AxiosRequestHeaders) => {
      headers.setContentType('multipart/form-data'); return body;
    }] } : {}),
  });
  return data;
}

export async function removeAvatar(signal?: AbortSignal): Promise<CurrentUser> {
  const { data } = await apiClient.delete<CurrentUser>('/users/me/avatar', { signal });
  return data;
}

export interface UpdateProfilePayload {
  fullName?: string;
  phone?: string;
}

export async function updateCurrentUser(payload: UpdateProfilePayload, signal?: AbortSignal): Promise<CurrentUser> {
  const { data } = await apiClient.patch<CurrentUser>('/users/me', payload, { signal });
  return data;
}
