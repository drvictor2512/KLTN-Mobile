import { Platform } from 'react-native';
import type { DocumentPickerAsset } from 'expo-document-picker';
import type { AxiosRequestConfig, AxiosRequestHeaders } from 'axios';
import { validateDocument } from '@/lib/contracts/api';

export function validateVerificationFile(file: DocumentPickerAsset, finalArtifact = false) {
  if (!finalArtifact) { validateDocument(file); return; }
  const size = file.file?.size ?? file.size;
  if (size === undefined || !Number.isFinite(size) || size <= 0) throw new Error('Tệp không được để trống hoặc không xác định được dung lượng.');
  if (size > 50 * 1024 * 1024) throw new Error('PDF cuối không được vượt quá 50 MiB.');
  if ((file.file?.type || file.mimeType || '').toLowerCase() !== 'application/pdf' && !/\.pdf$/i.test(file.name)) throw new Error('Chỉ chấp nhận PDF cho tài liệu ký cuối.');
}

export function verificationFilePayload(file: DocumentPickerAsset, finalArtifact = false) {
  validateVerificationFile(file, finalArtifact);
  const form = new FormData();
  if (Platform.OS === 'web') {
    if (!file.file) throw new Error('Vui lòng chọn lại tệp cần xác minh.');
    form.append('file', file.file, file.name);
  } else {
    const declared = file.mimeType?.toLowerCase();
    const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
    const type = finalArtifact ? 'application/pdf' : declared && ['application/pdf', 'image/png', 'image/jpeg'].includes(declared) ? declared
      : ({ pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg' } as Record<string, string>)[extension] ?? 'application/octet-stream';
    form.append('file', { uri: file.uri, name: file.name, type } as unknown as Blob);
  }
  return form;
}

export function verificationUploadConfig(signal?: AbortSignal, finalArtifact = false): AxiosRequestConfig {
  return {
    timeout: finalArtifact ? 120000 : 30000, signal,
    ...(Platform.OS !== 'web' ? { transformRequest: [(body: FormData, headers: AxiosRequestHeaders) => {
      headers.setContentType('multipart/form-data'); return body;
    }] } : {}),
  };
}
