import type { DocumentPickerAsset } from 'expo-document-picker';
import { apiClient, unauthenticatedApiClient } from '@/lib/api/api-client';
import { verificationFilePayload, verificationUploadConfig } from '@/lib/blockchain/verification-file';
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
export async function issueFinalArtifactVerification(id: string, signal?: AbortSignal) {
  return (await apiClient.post<IssuedVerification>(`/qr/final-artifact/${uuid(id)}`, undefined, { signal })).data;
}
export async function verifyPublicDocumentFile(code: string, file: DocumentPickerAsset, signal?: AbortSignal, targetType: IssuedVerification['targetType'] = 'CONTRACT_VERSION') {
  return (await unauthenticatedApiClient.post<PublicVerification>(path(code) + '/file', verificationFilePayload(file, targetType === 'FINAL_ARTIFACT'), verificationUploadConfig(signal, targetType === 'FINAL_ARTIFACT'))).data;
}
