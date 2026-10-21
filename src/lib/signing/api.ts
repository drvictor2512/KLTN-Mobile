import { decisionReason } from '@/lib/document-lifecycle/api';
import { emitDocumentChange } from '@/lib/document-lifecycle/events';
import { Platform } from 'react-native';
import type { DocumentPickerAsset } from 'expo-document-picker';
import { apiClient } from '@/lib/api/api-client';
import { signerSchema, validateSignature } from './utils';
import type { AssignmentPage, Invitation, CreateSignerPayload, CreateSignerResponse, LoadedSigningDocument, Signer, SigningListParams, SigningSummary } from './types';

function uuid(id: string) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) throw new Error('Đường dẫn ký không hợp lệ.');
  return id;
}
export async function listContractSigners(id: string, signal?: AbortSignal) {
  return (await apiClient.get<Signer[]>(`/contracts/${uuid(id)}/signers`, { signal })).data;
}
export async function listAppendixSigners(id: string, signal?: AbortSignal) {
  return (await apiClient.get<Signer[]>(`/appendices/${uuid(id)}/signers`, { signal })).data;
}
export async function createContractSigner(id: string, payload: CreateSignerPayload) {
  return createSignerAt(`/contracts/${uuid(id)}/signers`, payload);
}
export async function createAppendixSigner(id: string, payload: CreateSignerPayload) {
  return createSignerAt(`/appendices/${uuid(id)}/signers`, payload);
}
async function createSignerAt(path: string, payload: CreateSignerPayload) {
  const values = signerSchema.parse({ ...payload, signerRole: payload.signerRole ?? '' });
  const signerRole = values.signerRole.trim();
  const result = (await apiClient.post<CreateSignerResponse>(path, {
    fullName: values.fullName, email: values.email.toLowerCase(), ...(signerRole ? { signerRole } : {}),
  })).data;
  emitDocumentChange(); return result;
}
export async function renewSignerInvitation(id: string) {
  const result = (await apiClient.post<Invitation>(`/signers/${uuid(id)}/invitation`)).data;
  emitDocumentChange(); return result;
}
export async function removeSigner(id: string) {
  await apiClient.delete(`/signers/${uuid(id)}`);
  emitDocumentChange();
}
export async function startContractSigning(contractId: string, versionId: string) {
  await apiClient.post(`/contracts/${uuid(contractId)}/signing/start`, { versionId: uuid(versionId) });
  emitDocumentChange();
}
export async function startAppendixSigning(id: string) {
  await apiClient.post(`/appendices/${uuid(id)}/signing/start`);
  emitDocumentChange();
}
export async function listMyAssignments(params: SigningListParams, signal?: AbortSignal) {
  return (await apiClient.get<AssignmentPage>('/signers/me', { params, signal })).data;
}
export async function getMySummary(signal?: AbortSignal) {
  return (await apiClient.get<SigningSummary>('/signers/me/summary', { signal })).data;
}
export async function loadRegisteredSigningDocument(id: string, signal?: AbortSignal): Promise<LoadedSigningDocument> {
  const web = Platform.OS === 'web';
  const response = await apiClient.get<Blob | ArrayBuffer>(`/signers/${uuid(id)}/document`, {
    responseType: web ? 'blob' : 'arraybuffer', signal, timeout: 120000,
  });
  const mimeType = String(response.headers['content-type'] ?? (web ? (response.data as Blob).type : '')).split(';')[0].toLowerCase();
  if (!['application/pdf', 'image/png', 'image/jpeg'].includes(mimeType)) throw new Error('Định dạng tài liệu không được hỗ trợ.');
  if (web) {
    const blob = response.data as Blob;
    if (!blob.size) throw new Error('Tài liệu không có nội dung.');
    return { platform: 'web', blob, mimeType };
  }
  const bytes = response.data as ArrayBuffer;
  if (!bytes.byteLength) throw new Error('Tài liệu không có nội dung.');
  return { platform: 'native', bytes, mimeType };
}
export async function signAsRegistered(id: string, signature: DocumentPickerAsset, consent: boolean) {
  uuid(id);
  if (consent !== true) throw new Error('Bạn phải xác nhận đồng ý ký tài liệu này.');
  validateSignature(signature);
  const form = new FormData();
  if (Platform.OS === 'web') {
    if (!signature.file) throw new Error('Vui lòng chọn lại ảnh chữ ký.');
    form.append('signature', signature.file, signature.name);
  } else {
    const declared = signature.mimeType?.toLowerCase();
    const type = declared && ['image/png', 'image/jpeg'].includes(declared) ? declared : /\.png$/i.test(signature.name) ? 'image/png' : 'image/jpeg';
    form.append('signature', { uri: signature.uri, name: signature.name, type } as unknown as Blob);
  }
  form.append('consent', 'true');
  return (await apiClient.post<Signer>(`/signers/${uuid(id)}/sign`, form, {
    timeout: 120000,
    ...(Platform.OS !== 'web' ? {
      transformRequest: [(body: FormData, headers: import('axios').AxiosRequestHeaders) => {
        headers.setContentType('multipart/form-data'); return body;
      }],
    } : {}),
  })).data;
}


export async function declineAsRegistered(id: string, reason: string) {
  const { data } = await apiClient.post<Signer>(`/signers/${uuid(id)}/decline`, { reason: decisionReason(reason) });
  emitDocumentChange(); return data;
}
