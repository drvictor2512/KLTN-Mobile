import { decisionReason } from '@/lib/document-lifecycle/api';
import { emitDocumentChange } from '@/lib/document-lifecycle/events';
import { Platform } from 'react-native';
import type { DocumentPickerAsset } from 'expo-document-picker';
import { unauthenticatedApiClient } from '@/lib/api/api-client';
import { validateSignature } from './utils';
import type { GuestSigningAuthorization, LoadedSigningDocument, OtpChallenge, Signer } from './types';

export function invitationToken(value: string) {
  let token = value.trim();
  // Accept the same invitation fragment as Web, as well as the raw code.
  if (token.includes('#')) token = new URLSearchParams(token.slice(token.indexOf('#') + 1)).get('invitation') ?? '';
  if (token.length < 32 || token.length > 256) throw new Error('Mã lời mời phải có từ 32 đến 256 ký tự.');
  return token;
}
function signerId(value: string) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)) throw new Error('Lượt ký không hợp lệ.');
  return value;
}
export function validGuestAuthorization(value: unknown): value is GuestSigningAuthorization {
  if (!value || typeof value !== 'object') return false;
  const a = value as GuestSigningAuthorization;
  return typeof a.guestSigningToken === 'string' && !!a.guestSigningToken && typeof a.signerId === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(a.signerId) &&
    typeof a.contractId === 'string' && !!a.contractId &&
    Number.isFinite(Date.parse(a.expiresAt)) && Date.parse(a.expiresAt) > Date.now() &&
    a.document?.contractId === a.contractId &&
    ((a.document.type === 'CONTRACT' && a.appendixId === null && a.document.id === a.contractId) ||
      (a.document.type === 'APPENDIX' && typeof a.appendixId === 'string' && !!a.appendixId && a.document.id === a.appendixId)) &&
    typeof a.document.code === 'string' && typeof a.document.title === 'string' && typeof a.document.fileHash === 'string';
}
export async function requestGuestOtp(value: string) {
  const { data } = await unauthenticatedApiClient.post<OtpChallenge>('/guest-signing/otp/request', { invitationToken: invitationToken(value) });
  return { expiresAt: data.expiresAt };
}
export async function verifyGuestOtp(value: string, code: string) {
  const otp = code.trim();
  if (!/^\d{6}$/.test(otp)) throw new Error('OTP phải gồm đúng 6 chữ số.');
  const authorization = (await unauthenticatedApiClient.post<GuestSigningAuthorization>('/guest-signing/otp/verify', { invitationToken: invitationToken(value), otp })).data;
  if (!validGuestAuthorization(authorization)) throw new Error('Phiên ký không hợp lệ hoặc đã hết hạn. Vui lòng yêu cầu OTP mới.');
  return authorization;
}
export async function loadGuestSigningDocument(id: string, token: string, signal?: AbortSignal): Promise<LoadedSigningDocument> {
  if (!token.trim()) throw new Error('Phiên ký khách không hợp lệ. Vui lòng xác minh lại OTP.');
  const web = Platform.OS === 'web';
  const response = await unauthenticatedApiClient.get<Blob | ArrayBuffer>(`/guest-signing/signers/${signerId(id)}/document`, {
    headers: { Authorization: `Bearer ${token}` }, responseType: web ? 'blob' : 'arraybuffer', signal, timeout: 120000,
  });
  const mimeType = String(response.headers['content-type'] ?? (web ? (response.data as Blob).type : '')).split(';')[0].trim().toLowerCase();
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
export async function signAsGuest(authorization: GuestSigningAuthorization, signature: DocumentPickerAsset, consent: boolean) {
  if (!validGuestAuthorization(authorization)) throw new Error('Phiên ký đã hết hạn. Vui lòng xác minh lại OTP.');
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
  form.append('guestSigningToken', authorization.guestSigningToken);
  form.append('consent', 'true');
  return (await unauthenticatedApiClient.post<Signer>(`/guest-signing/signers/${signerId(authorization.signerId)}/sign`, form, {
    timeout: 120000,
    ...(Platform.OS !== 'web' ? { transformRequest: [(body: FormData, headers: import('axios').AxiosRequestHeaders) => {
      headers.setContentType('multipart/form-data'); return body;
    }] } : {}),
  })).data;
}

export async function declineAsGuest(authorization: GuestSigningAuthorization, reason: string) {
  if (!validGuestAuthorization(authorization)) throw new Error('Phiên ký đã hết hạn. Vui lòng xác minh lại OTP.');
  const { data } = await unauthenticatedApiClient.post<Signer>(`/guest-signing/signers/${signerId(authorization.signerId)}/decline`, { guestSigningToken: authorization.guestSigningToken, reason: decisionReason(reason) });
  emitDocumentChange(); return data;
}
