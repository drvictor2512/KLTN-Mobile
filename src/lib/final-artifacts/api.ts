import type { DocumentPickerAsset } from 'expo-document-picker';
import { verificationFilePayload, verificationUploadConfig } from '@/lib/blockchain/verification-file';
import { apiClient } from '@/lib/api/api-client';
import type { FinalArtifact, FinalArtifactTarget, FinalArtifactVerification } from './types';
function uuid(id: string) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) throw new Error('Đường dẫn PDF cuối không hợp lệ.');
  return id;
}
function path(type: FinalArtifactTarget, id: string) {
  return `/${type === 'contract' ? 'contracts' : 'appendices'}/${uuid(id)}/final-artifact`;
}
export async function getFinalArtifact(type: FinalArtifactTarget, id: string, signal?: AbortSignal) {
  return (await apiClient.get<FinalArtifact>(path(type, id), { signal })).data;
}
export async function generateFinalArtifact(type: FinalArtifactTarget, id: string, signal?: AbortSignal) {
  return (await apiClient.post<FinalArtifact>(path(type, id), undefined, { signal })).data;
}
export async function verifyFinalArtifact(artifactId: string, signal?: AbortSignal) {
  return (await apiClient.get<FinalArtifactVerification>(`/blockchain/verify/final-artifact/${uuid(artifactId)}`, { signal, timeout: 30000 })).data;
}
export function checkArtifact(artifact: FinalArtifact, type: FinalArtifactTarget, documentId: string) {
  if (artifact.targetType !== (type === 'contract' ? 'CONTRACT' : 'APPENDIX') ||
      (type === 'contract' ? artifact.contractId : artifact.appendixId) !== documentId) throw new Error('PDF bằng chứng không thuộc tài liệu này.');
  return artifact;
}

export async function verifyFinalArtifactFile(artifactId: string, file: DocumentPickerAsset, signal?: AbortSignal) {
  return (await apiClient.post<FinalArtifactVerification>(`/blockchain/verify/final-artifact/${uuid(artifactId)}/file`, verificationFilePayload(file, true), verificationUploadConfig(signal, true))).data;
}
export function checkArtifactVerification(result: FinalArtifactVerification, artifact: FinalArtifact, type: FinalArtifactTarget, documentId: string) {
  checkArtifact(artifact, type, documentId);
  if (result.finalArtifactId !== artifact.id || result.targetType !== artifact.targetType || result.documentId !== documentId || result.fileHash.toLowerCase() !== artifact.fileHash.toLowerCase()) throw new Error('Kết quả xác minh không thuộc PDF cuối này. Hãy tải lại tài liệu.');
  return result;
}
