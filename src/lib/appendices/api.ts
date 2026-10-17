import { Platform } from 'react-native';
import type { AxiosRequestConfig, AxiosRequestHeaders } from 'axios';
import { apiClient } from '@/lib/api/api-client';
import { emitDeletion } from '@/lib/api/deletion-events';
import { validateDocument } from '@/lib/contracts/api';
import type { Appendix, AppendixListParams, AppendixPage, CreateAppendixPayload, UpdateAppendixPayload } from './types';

function uuid(value: string) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)) throw new Error('Đường dẫn phụ lục không hợp lệ. Vui lòng chọn lại từ danh sách.');
  return value;
}
export async function listAppendices(contractId: string, params: AppendixListParams, signal?: AbortSignal) {
  return (await apiClient.get<AppendixPage>(`/contracts/${uuid(contractId)}/appendices`, { params, signal })).data;
}
export async function getAppendix(id: string, signal?: AbortSignal) {
  return (await apiClient.get<Appendix>(`/appendices/${uuid(id)}`, { signal })).data;
}
function toFormData(payload: CreateAppendixPayload | UpdateAppendixPayload) {
  const form = new FormData();
  if (payload.code !== undefined) form.append('code', payload.code);
  if (payload.title !== undefined) form.append('title', payload.title);
  if (payload.effectiveDate !== undefined) form.append('effectiveDate', payload.effectiveDate ?? '');
  if (payload.file) {
    const file = payload.file;
    validateDocument(file);
    if (Platform.OS === 'web') {
      if (!file.file) throw new Error('Vui lòng chọn lại tệp phụ lục.');
      form.append('file', file.file, file.name);
    } else {
      const declared = file.mimeType?.toLowerCase();
      const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
      const type = declared && ['application/pdf', 'image/png', 'image/jpeg'].includes(declared) ? declared
        : ({ pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg' } as Record<string, string>)[extension] ?? 'application/octet-stream';
      form.append('file', { uri: file.uri, name: file.name, type } as unknown as Blob);
    }
  }
  return form;
}
function uploadOptions(onProgress?: (percent: number) => void): AxiosRequestConfig {
  return {
    timeout: 120000,
    onUploadProgress: onProgress ? event => {
      if (event.total && Number.isFinite(event.total)) onProgress(Math.max(0, Math.min(100, Math.round(event.loaded / event.total * 100))));
    } : undefined,
    ...(Platform.OS !== 'web' ? { transformRequest: [(body: FormData, headers: AxiosRequestHeaders) => {
      headers.setContentType('multipart/form-data'); return body;
    }] } : {}),
  };
}
export async function createAppendix(contractId: string, payload: CreateAppendixPayload, onProgress?: (percent: number) => void) {
  uuid(contractId);
  if (!payload.file) throw new Error('Vui lòng chọn tệp phụ lục.');
  return (await apiClient.post<Appendix>(`/contracts/${contractId}/appendices`, toFormData(payload), uploadOptions(onProgress))).data;
}
export async function updateAppendix(id: string, payload: UpdateAppendixPayload, onProgress?: (percent: number) => void) {
  uuid(id);
  return (await apiClient.patch<Appendix>(`/appendices/${id}`, toFormData(payload), uploadOptions(onProgress))).data;
}
export async function deleteAppendix(id: string, contractId?: string) {
  await apiClient.delete(`/appendices/${uuid(id)}`);
  emitDeletion({ entity: 'appendix', id, contractId });
}
