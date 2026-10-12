import { Platform } from 'react-native';
import type { DocumentPickerAsset } from 'expo-document-picker';
import { apiClient } from '@/lib/api/api-client';
import { validateDocument } from '@/lib/contracts/api';
import type { VersionAnchor, VersionVerification } from './types';

const timeout = 30000;
function uuid(id: string) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) throw new Error('Đường dẫn blockchain không hợp lệ.');
  return id;
}
export async function anchorContract(contractId: string, signal?: AbortSignal) {
  return (await apiClient.post<VersionAnchor>('/blockchain/anchor', { contractId: uuid(contractId) }, { timeout, signal })).data;
}
export async function getAnchorBatch(batchId: string, signal?: AbortSignal) {
  return (await apiClient.get<VersionAnchor>(`/blockchain/anchors/${uuid(batchId)}`, { timeout, signal })).data;
}
export async function getLatestContractVersionAnchor(versionId: string, signal?: AbortSignal) {
  return (await apiClient.get<VersionAnchor>(`/blockchain/anchors/contract-version/${uuid(versionId)}/latest`, { timeout, signal })).data;
}
export async function verifyContractVersion(versionId: string, signal?: AbortSignal) {
  return (await apiClient.get<VersionVerification>(`/blockchain/verify/contract-version/${uuid(versionId)}`, { timeout, signal })).data;
}
export async function verifyContractVersionFile(versionId: string, file: DocumentPickerAsset, signal?: AbortSignal) {
  uuid(versionId); validateDocument(file);
  const form = new FormData();
  if (Platform.OS === 'web') {
    if (!file.file) throw new Error('Vui lòng chọn lại tệp cần xác minh.');
    form.append('file', file.file, file.name);
  } else {
    const declared = file.mimeType?.toLowerCase();
    const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
    const type = declared && ['application/pdf', 'image/png', 'image/jpeg'].includes(declared) ? declared
      : ({ pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg' } as Record<string, string>)[extension] ?? 'application/octet-stream';
    form.append('file', { uri: file.uri, name: file.name, type } as unknown as Blob);
  }
  return (await apiClient.post<VersionVerification>(`/blockchain/verify/contract-version/${versionId}/file`, form, {
    timeout, signal,
    ...(Platform.OS !== 'web' ? { transformRequest: [(body: FormData, headers: import('axios').AxiosRequestHeaders) => {
      headers.setContentType('multipart/form-data'); return body;
    }] } : {}),
  })).data;
}
