import { Platform } from 'react-native';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { unauthenticatedApiClient } from '@/lib/api/api-client';

export async function saveRootCertificate(signal: AbortSignal) {
  const { data } = await unauthenticatedApiClient.get<string>('/pki/root-ca.crt', { responseType: 'text', signal });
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
