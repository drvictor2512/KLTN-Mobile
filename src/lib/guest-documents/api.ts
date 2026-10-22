import { Platform } from 'react-native';
import { z } from 'zod';
import type { DocumentPickerAsset } from 'expo-document-picker';
import { apiClient, unauthenticatedApiClient } from '@/lib/api/api-client';
import { documentUuid } from '@/lib/document-lifecycle/api';
import { verificationFilePayload, verificationUploadConfig } from '@/lib/blockchain/verification-file';
import type { FinalArtifactVerification } from '@/lib/final-artifacts/types';
import type { LoadedSigningDocument } from '@/lib/signing/types';

const challengeSchema = z.object({ expiresAt: z.string().datetime(), resendAvailableAt: z.string().datetime(), message: z.string() });
const authorizationSchema = z.object({ accessToken: z.string().min(1), expiresAt: z.string().datetime() });
export const guestDocumentMetadataSchema = z.object({
  artifactId: z.string().uuid(), documentCode: z.string(), title: z.string(), documentType: z.enum(['CONTRACT', 'APPENDIX']),
  generatedAt: z.string().datetime(), fileHash: z.string(),
});
export type GuestDocumentMetadata = z.infer<typeof guestDocumentMetadataSchema>;
export type ReceiptChallenge = z.infer<typeof challengeSchema>;
export interface GuestDocumentSession { accessId: string; accessToken: string; expiresAt: string }
function path(id: string) { return `/guest-documents/${documentUuid(id)}`; }
function access(session: GuestDocumentSession) {
  documentUuid(session.accessId);
  if (!session.accessToken.trim() || /[\r\n]/.test(session.accessToken) || !Number.isFinite(Date.parse(session.expiresAt)) || Date.parse(session.expiresAt) <= Date.now()) throw new Error('Phiên nhận PDF đã hết hạn. Hãy xác minh lại OTP.');
  return { Authorization: `Bearer ${session.accessToken}` };
}
export async function requestReceiptOtp(id: string, signal?: AbortSignal) {
  return challengeSchema.parse((await unauthenticatedApiClient.post(path(id) + '/otp/request', undefined, { signal })).data);
}
export async function verifyReceiptOtp(id: string, otp: string, signal?: AbortSignal): Promise<GuestDocumentSession> {
  if (!/^\d{6}$/.test(otp.trim())) throw new Error('OTP phải gồm đúng 6 chữ số.');
  const authorization = authorizationSchema.parse((await unauthenticatedApiClient.post(path(id) + '/otp/verify', { otp: otp.trim() }, { signal })).data);
  const session = { accessId: id, ...authorization }; access(session); return session;
}
export async function getGuestDocument(session: GuestDocumentSession, signal?: AbortSignal) {
  return guestDocumentMetadataSchema.parse((await unauthenticatedApiClient.get(path(session.accessId), { headers: access(session), signal })).data);
}
export async function downloadGuestDocument(session: GuestDocumentSession, signal?: AbortSignal): Promise<LoadedSigningDocument> {
  const web = Platform.OS === 'web';
  const response = await unauthenticatedApiClient.get<Blob | ArrayBuffer>(path(session.accessId) + '/file', { headers: access(session), signal, responseType: web ? 'blob' : 'arraybuffer', timeout: 120000 });
  const mimeType = String(response.headers['content-type'] ?? (web ? (response.data as Blob).type : '')).split(';')[0].trim().toLowerCase();
  if (mimeType !== 'application/pdf') throw new Error('Máy chủ chưa trả về PDF ký cuối hợp lệ.');
  if (web) {
    const blob = response.data as Blob; if (!blob.size) throw new Error('PDF không có nội dung.');
    return { platform: 'web', blob, mimeType };
  }
  const bytes = response.data as ArrayBuffer; if (!bytes.byteLength) throw new Error('PDF không có nội dung.');
  return { platform: 'native', bytes, mimeType };
}
export async function verifyGuestDocument(session: GuestDocumentSession, file?: DocumentPickerAsset, signal?: AbortSignal) {
  const headers = access(session);
  if (file) return (await unauthenticatedApiClient.post<FinalArtifactVerification>(path(session.accessId) + '/verification/file', verificationFilePayload(file, true), { ...verificationUploadConfig(signal, true), headers })).data;
  return (await unauthenticatedApiClient.get<FinalArtifactVerification>(path(session.accessId) + '/verification', { headers, signal, timeout: 30000 })).data;
}
export function checkGuestDocumentVerification(result: FinalArtifactVerification, document: GuestDocumentMetadata) {
  if (result.finalArtifactId !== document.artifactId || result.targetType !== document.documentType || result.fileHash.toLowerCase() !== document.fileHash.toLowerCase()) throw new Error('Kết quả xác minh không thuộc PDF cuối đang xem. Hãy tải lại thông tin.');
  return result;
}
export async function queueGuestDocumentDelivery(artifactId: string, signal?: AbortSignal) {
  const result = await apiClient.post(`/final-artifacts/${documentUuid(artifactId)}/guest-delivery`, undefined, { signal });
  return z.object({ queuedCount: z.number().int().nonnegative(), guestCount: z.number().int().nonnegative(), cooldownMinutes: z.number().positive() }).parse(result.data);
}
