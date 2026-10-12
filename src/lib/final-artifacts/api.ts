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
  return (await apiClient.get<FinalArtifactVerification>(`/blockchain/verify/final-artifact/${uuid(artifactId)}`, { signal })).data;
}
export function checkArtifact(artifact: FinalArtifact, type: FinalArtifactTarget, documentId: string) {
  if (artifact.targetType !== (type === 'contract' ? 'CONTRACT' : 'APPENDIX') ||
      (type === 'contract' ? artifact.contractId : artifact.appendixId) !== documentId) throw new Error('PDF bằng chứng không thuộc tài liệu này.');
  return artifact;
}
