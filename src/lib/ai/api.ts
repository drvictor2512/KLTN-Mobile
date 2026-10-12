import { apiClient } from '@/lib/api/api-client';
import { parseContractExtractionResponse } from './parser';

function uuid(id: string) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) throw new Error('Đường dẫn trích xuất AI không hợp lệ.');
  return id;
}
export async function extractContractVersion(contractId: string, versionId: string, refresh = false, signal?: AbortSignal) {
  const { data } = await apiClient.post<unknown>(`/contracts/${uuid(contractId)}/versions/${uuid(versionId)}/extraction`, { refresh }, { signal });
  const result = parseContractExtractionResponse(data);
  if (result.contractId !== contractId || result.sourceVersionId !== versionId) throw new Error('Kết quả AI không thuộc phiên bản hợp đồng này.');
  return result;
}
