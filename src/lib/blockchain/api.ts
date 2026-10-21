import type { DocumentPickerAsset } from 'expo-document-picker';
import { apiClient } from '@/lib/api/api-client';
import { verificationFilePayload as filePayload, verificationUploadConfig as uploadConfig } from './verification-file';
import type { AppendixAnchor, AppendixVerification, DocumentAnchor, VersionAnchor, VersionVerification } from './types';

const timeout = 30000;
function uuid(id: string) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) throw new Error('Đường dẫn blockchain không hợp lệ.');
  return id;
}
export async function anchorContract(contractId: string, signal?: AbortSignal) {
  return (await apiClient.post<VersionAnchor>('/blockchain/anchor', { contractId: uuid(contractId) }, { timeout, signal })).data;
}
export async function getAnchorBatch(batchId: string, signal?: AbortSignal) {
  return (await apiClient.get<DocumentAnchor>(`/blockchain/anchors/${uuid(batchId)}`, { timeout, signal })).data;
}
export async function getLatestContractVersionAnchor(versionId: string, signal?: AbortSignal) {
  return (await apiClient.get<VersionAnchor>(`/blockchain/anchors/contract-version/${uuid(versionId)}/latest`, { timeout, signal })).data;
}
export async function verifyContractVersion(versionId: string, signal?: AbortSignal) {
  return (await apiClient.get<VersionVerification>(`/blockchain/verify/contract-version/${uuid(versionId)}`, { timeout, signal })).data;
}
export async function verifyContractVersionFile(versionId: string, file: DocumentPickerAsset, signal?: AbortSignal) {
  uuid(versionId);
  return (await apiClient.post<VersionVerification>(`/blockchain/verify/contract-version/${versionId}/file`, filePayload(file), uploadConfig(signal))).data;
}
export async function anchorAppendix(appendixId: string, signal?: AbortSignal) {
  return (await apiClient.post<AppendixAnchor>('/blockchain/anchor/appendix', { appendixId: uuid(appendixId) }, { timeout, signal })).data;
}
export async function getLatestAppendixAnchor(appendixId: string, signal?: AbortSignal) {
  return (await apiClient.get<AppendixAnchor>(`/blockchain/anchors/appendix/${uuid(appendixId)}/latest`, { timeout, signal })).data;
}
export async function verifyAppendix(appendixId: string, signal?: AbortSignal) {
  return (await apiClient.get<AppendixVerification>(`/blockchain/verify/appendix/${uuid(appendixId)}`, { timeout, signal })).data;
}
export async function verifyAppendixFile(appendixId: string, file: DocumentPickerAsset, signal?: AbortSignal) {
  uuid(appendixId);
  return (await apiClient.post<AppendixVerification>(`/blockchain/verify/appendix/${appendixId}/file`, filePayload(file), uploadConfig(signal))).data;
}
export async function releaseMissingAnchor(batchId: string, signal?: AbortSignal) {
  return (await apiClient.post<DocumentAnchor>(`/blockchain/anchors/${uuid(batchId)}/release-missing`, undefined, { timeout, signal })).data;
}
