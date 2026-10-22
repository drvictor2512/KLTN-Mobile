import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { downloadGuestDocument, type GuestDocumentSession } from './api';

export async function saveGuestDocument(session: GuestDocumentSession, artifactId: string, signal: AbortSignal) {
  const result = await downloadGuestDocument(session, signal);
  if (signal.aborted) return;
  const name = `final-signed-${artifactId}.pdf`;
  if (result.platform === 'web') {
    const url = URL.createObjectURL(result.blob);
    const link = document.createElement('a'); link.href = url; link.download = name; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000); return;
  }
  if (!await Sharing.isAvailableAsync()) throw new Error('Thiết bị chưa hỗ trợ mở/chia sẻ PDF. Vui lòng thử trên thiết bị khác.');
  if (signal.aborted) return;
  const file = new File(Paths.cache, Date.now() + '-' + name);
  try {
    file.create(); file.write(new Uint8Array(result.bytes));
    await Sharing.shareAsync(file.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: 'Mở hoặc lưu PDF ký cuối' });
  } finally { try { if (file.exists) file.delete(); } catch { /* The OS can clean up the cache. */ } }
}
