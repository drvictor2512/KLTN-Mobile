import { Platform } from 'react-native';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { unauthenticatedApiClient } from '@/lib/api/api-client';
import { ApiError } from '@/lib/api/api-error';

export async function saveRootCertificate(signal: AbortSignal) {
  let data: string;
  try {
    data = (await unauthenticatedApiClient.get<string>('/pki/root-ca.crt', { responseType: 'text', signal })).data;
  } catch (cause) {
    // Axios text responses may carry the backend error as a JSON string.
    let code = cause instanceof ApiError ? cause.code : undefined;
    if (cause instanceof ApiError && typeof cause.details === 'string') {
      try { code = JSON.parse(cause.details).code ?? code; } catch { /* Keep the normalized code. */ }
    }
    if (code === 'CA_DEMO_NOT_INITIALIZED') throw new Error('Máy chủ chưa nạp chứng thư gốc CA nội bộ. Vui lòng liên hệ quản trị hệ thống.');
    throw cause;
  }
  if (signal.aborted) return;
  if (typeof data !== 'string' || !data.includes('-----BEGIN CERTIFICATE-----') || !data.includes('-----END CERTIFICATE-----')) throw new Error('Không tải được chứng thư gốc hợp lệ.');
  const name = 'kltn-demo-root-ca.crt';
  if (Platform.OS === 'web') {
    const url = URL.createObjectURL(new Blob([data], { type: 'application/x-pem-file' }));
    const link = document.createElement('a'); link.href = url; link.download = name; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000); return;
  }
  if (!await Sharing.isAvailableAsync()) throw new Error('Thiết bị chưa hỗ trợ lưu/chia sẻ chứng thư.');
  if (signal.aborted) return;
  const file = new File(Paths.cache, Date.now() + '-' + name);
  try {
    file.create(); file.write(data);
    await Sharing.shareAsync(file.uri, { mimeType: 'application/x-x509-ca-cert', dialogTitle: 'Lưu chứng thư gốc CA nội bộ' });
  } finally { try { if (file.exists) file.delete(); } catch { /* Cache cleanup can be deferred to the OS. */ } }
}
