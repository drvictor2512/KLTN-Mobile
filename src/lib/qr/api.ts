import { Platform } from 'react-native';
import type { DocumentPickerAsset } from 'expo-document-picker';
import { apiClient, unauthenticatedApiClient } from '@/lib/api/api-client';
import { validateDocument } from '@/lib/contracts/api';
import type { IssuedVerification, PublicVerification } from './types';

function uuid(id: string) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) throw new Error('Đường dẫn phát hành QR không hợp lệ.');
  return id;
}
function path(code: string) {
  const value = code.trim();
  if (!value) throw new Error('Vui lòng nhập mã hoặc liên kết xác minh.');
  return '/public/verification/' + encodeURIComponent(value);
}
export async function issueContractVersionVerification(id: string, signal?: AbortSignal) {
  return (await apiClient.post<IssuedVerification>(`/qr/contract-version/${uuid(id)}`, undefined, { signal })).data;
}
export async function issueAppendixVerification(id: string, signal?: AbortSignal) {
  return (await apiClient.post<IssuedVerification>(`/qr/appendix/${uuid(id)}`, undefined, { signal })).data;
}
export async function verifyPublicDocument(code: string, signal?: AbortSignal) {
  return (await unauthenticatedApiClient.get<PublicVerification>(path(code), { timeout: 30000, signal })).data;
}
export async function verifyPublicDocumentFile(code: string, file: DocumentPickerAsset, signal?: AbortSignal) {
  const url = path(code); validateDocument(file);
  const form = new FormData();
  if (Platform.OS === 'web') {
    if (!file.file) throw new Error('Vui lòng chọn lại file cần đối chiếu.');
    form.append('file', file.file, file.name);
  } else {
    const declared = file.mimeType?.toLowerCase();
    const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
    const type = declared && ['application/pdf', 'image/png', 'image/jpeg'].includes(declared) ? declared
      : ({ pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg' } as Record<string, string>)[extension] ?? 'application/octet-stream';
    form.append('file', { uri: file.uri, name: file.name, type } as unknown as Blob);
  }
  return (await unauthenticatedApiClient.post<PublicVerification>(url + '/file', form, {
    timeout: 30000, signal,
    ...(Platform.OS !== 'web' ? { transformRequest: [(body: FormData, headers: import('axios').AxiosRequestHeaders) => {
      headers.setContentType('multipart/form-data'); return body;
    }] } : {}),
  })).data;
}
