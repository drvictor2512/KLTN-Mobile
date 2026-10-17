import { apiClient } from '@/lib/api/api-client';
import type { CreatePartnerPayload, PaginatedPartners, Partner, PartnerListParams, UpdatePartnerPayload } from './types';
import { emitDeletion } from '@/lib/api/deletion-events';

function partnerPath(id: string) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    throw new Error('Đường dẫn đối tác không hợp lệ. Vui lòng quay lại danh sách.');
  }
  return `/partners/${id}`;
}

export async function listPartners(params: PartnerListParams, signal?: AbortSignal) {
  return (await apiClient.get<PaginatedPartners>('/partners', { params, signal })).data;
}

export async function getPartner(id: string, signal?: AbortSignal) {
  return (await apiClient.get<Partner>(partnerPath(id), { signal })).data;
}

export async function createPartner(payload: CreatePartnerPayload) {
  return (await apiClient.post<Partner>('/partners', payload)).data;
}

export async function updatePartner(id: string, payload: UpdatePartnerPayload) {
  return (await apiClient.patch<Partner>(partnerPath(id), payload)).data;
}

export async function deletePartner(id: string) {
  await apiClient.delete(partnerPath(id));
  emitDeletion({ entity: 'partner', id });
}
