import { Camera } from 'expo-camera';
import { readVerificationCode } from './utils';

export async function readVerificationQrImage(uri: string): Promise<string> {
  const results = await Camera.scanFromURLAsync(uri, ['qr']);
  const codes = new Set<string>();
  for (const result of results) {
    try {
      codes.add(readVerificationCode(result.data));
    } catch {
      // Other QR links in an image are not verification links.
    }
  }
  if (codes.size === 0) {
    throw new Error('Không tìm thấy mã QR xác minh trong ảnh. Hãy chọn ảnh rõ nét hoặc quét bằng camera.');
  }
  if (codes.size > 1) {
    throw new Error('Ảnh chứa nhiều mã QR khác nhau. Hãy chọn ảnh chỉ có một mã QR cần xác minh.');
  }
  return [...codes][0];
}
