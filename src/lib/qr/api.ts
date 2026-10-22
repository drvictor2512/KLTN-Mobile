import type { DocumentPickerAsset } from 'expo-document-picker';
import { apiClient, unauthenticatedApiClient } from '@/lib/api/api-client';
import { verificationFilePayload, verificationUploadConfig } from '@/lib/blockchain/verification-file';
import type { IssuedVerification, PublicVerification } from './types';
import { issuedVerificationSchema, qrPublicationSchema } from './types';

function uuid(id: string) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) throw new Error('Đường dẫn phát hành QR không hợp lệ.');
  return id;
}
function path(code: string) {
  const value = code.trim();
  if (!/^[A-Za-z0-9_-]{43}$/.test(value)) throw new Error('Mã xác minh không hợp lệ.');
  return '/public/verification/' + encodeURIComponent(value);
}
export async function issueContractVersionVerification(id: string, signal?: AbortSignal) {
  return issuedVerificationSchema.parse((await apiClient.post(`/qr/contract-version/${uuid(id)}`, undefined, { signal })).data);
}
export async function issueAppendixVerification(id: string, signal?: AbortSignal) {
  return issuedVerificationSchema.parse((await apiClient.post(`/qr/appendix/${uuid(id)}`, undefined, { signal })).data);
}
export async function verifyPublicDocument(code: string, signal?: AbortSignal) {
  return (await unauthenticatedApiClient.get<PublicVerification>(path(code), { timeout: 30000, signal })).data;
}
export async function issueFinalArtifactVerification(id: string, signal?: AbortSignal) {
  return issuedVerificationSchema.parse((await apiClient.post(`/qr/final-artifact/${uuid(id)}`, undefined, { signal })).data);
}
export async function verifyPublicDocumentFile(code: string, file: DocumentPickerAsset, signal?: AbortSignal, targetType: IssuedVerification['targetType'] = 'CONTRACT_VERSION') {
  return (await unauthenticatedApiClient.post<PublicVerification>(path(code) + '/file', verificationFilePayload(file, targetType === 'FINAL_ARTIFACT'), verificationUploadConfig(signal, targetType === 'FINAL_ARTIFACT'))).data;
}
function publicationPath(type: IssuedVerification['targetType'], id: string) {
  const target = { CONTRACT_VERSION: 'contract-version', APPENDIX: 'appendix', FINAL_ARTIFACT: 'final-artifact' }[type];
  return `/qr/${target}/${uuid(id)}`;
}
export async function getQrPublication(type: IssuedVerification['targetType'], id: string, signal?: AbortSignal) {
  const result = qrPublicationSchema.parse((await apiClient.get(publicationPath(type, id), { signal })).data);
  if (result.targetType !== type) throw new Error('Thông tin QR không thuộc tài liệu đang xem.');
  return result;
}
export async function changeQrPublication(type: IssuedVerification['targetType'], id: string, action: 'rotate' | 'revoke', expectedRevision: number, signal?: AbortSignal) {
  if (!Number.isSafeInteger(expectedRevision) || expectedRevision < 1) throw new Error('Hãy tải lại trạng thái QR trước khi xác nhận.');
  const result = qrPublicationSchema.parse((await apiClient.post(publicationPath(type, id) + '/' + action, { expectedRevision }, { signal })).data);
  if (result.targetType !== type) throw new Error('Thông tin QR không thuộc tài liệu đang xem.');
  return result;
}
