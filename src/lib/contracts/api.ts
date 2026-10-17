import { Platform, Linking } from 'react-native';
import type { DocumentPickerAsset } from 'expo-document-picker';
import { apiClient } from '@/lib/api/api-client';
import { emitDeletion } from '@/lib/api/deletion-events';
import { listPartners } from '@/lib/partners/api';
import type { Contract, ContractVersion, ContractListParams, CreateContractPayload, UpdateContractPayload, Page } from './types';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function requireUuid(id: string) {
  if (!uuidPattern.test(id)) {
    throw new Error('Đường dẫn hợp đồng không hợp lệ. Vui lòng quay lại danh sách và chọn hợp đồng.');
  }
  return id;
}
function contractPath(id: string) {
  return `/contracts/${requireUuid(id)}`;
}

export async function listContracts(params: ContractListParams, signal?: AbortSignal) {
  return (await apiClient.get<Page<Contract>>('/contracts', { params, signal })).data;
}
export async function getContract(id: string) {
  return (await apiClient.get<Contract>(contractPath(id))).data;
}
export async function createContract(payload: CreateContractPayload) {
  return (await apiClient.post<Contract>('/contracts', payload)).data;
}
export async function updateContract(id: string, payload: UpdateContractPayload) {
  return (await apiClient.patch<Contract>(contractPath(id), payload)).data;
}
export async function deleteContract(id: string) {
  await apiClient.delete(contractPath(id));
  emitDeletion({ entity: 'contract', id });
}
export async function listContractVersions(id: string) {
  return (await apiClient.get<ContractVersion[]>(`${contractPath(id)}/versions`)).data;
}
export async function getContractVersion(id: string, versionId: string) {
  return (await apiClient.get<ContractVersion>(`${contractPath(id)}/versions/${requireUuid(versionId)}`)).data;
}
// Only the partner options required by the contract form/filter.
export async function listContractPartners(signal?: AbortSignal) {
  return (await listPartners({ page: 1, limit: 100 }, signal)).data;
}
export function validateDocument(file: DocumentPickerAsset) {
  const size = file.file?.size ?? file.size;
  if (size === undefined || !Number.isFinite(size) || size <= 0) throw new Error('Tệp không được để trống hoặc không xác định được dung lượng.');
  if (size > 20 * 1024 * 1024) throw new Error('Tệp không được vượt quá 20 MiB.');
  if (!['application/pdf', 'image/png', 'image/jpeg'].includes((file.file?.type || file.mimeType || '').toLowerCase()) &&
      !/\.(pdf|png|jpe?g)$/i.test(file.name)) throw new Error('Chỉ chấp nhận PDF, PNG hoặc JPEG.');
}
export async function createContractVersion(id: string, file: DocumentPickerAsset, note = '', onProgress?: (percent: number) => void) {
  requireUuid(id);
  validateDocument(file);
  const changeNote = note.trim();
  if (changeNote.length > 1000) throw new Error('Ghi chú không được vượt quá 1000 ký tự.');
  const form = new FormData();
  if (Platform.OS === 'web') {
    if (!file.file) throw new Error('Vui lòng chọn lại tệp.');
    form.append('file', file.file, file.name);
  } else {
    const extension = file.name.split('.').pop()?.toLowerCase();
    const declaredMime = file.mimeType?.toLowerCase();
    const mime = declaredMime && ['application/pdf', 'image/png', 'image/jpeg'].includes(declaredMime)
      ? declaredMime
      : ({ pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg' } as Record<string, string>)[extension ?? ''];
    form.append('file', { uri: file.uri, name: file.name, type: mime ?? 'application/octet-stream' } as unknown as Blob);
  }
  if (changeNote) form.append('changeNote', changeNote);
  return (await apiClient.post<ContractVersion>(`${contractPath(id)}/versions`, form, {
    timeout: 120000,
    onUploadProgress: onProgress ? event => {
      if (event.total && Number.isFinite(event.total)) {
        onProgress(Math.max(0, Math.min(100, Math.round(event.loaded / event.total * 100))));
      }
    } : undefined,
    // The shared interceptor removes Content-Type for FormData. Native XHR needs
    // the multipart type restored before Axios applies its POST defaults.
    ...(Platform.OS !== 'web' ? {
      transformRequest: [(body: FormData, headers: import('axios').AxiosRequestHeaders) => {
        headers.setContentType('multipart/form-data');
        return body;
      }],
    } : {}),
  })).data;
}
export async function openDocument(url: string) {
  if (!/^https?:\/\//i.test(url)) throw new Error('URL tài liệu không hợp lệ.');
  await Linking.openURL(url);
}

