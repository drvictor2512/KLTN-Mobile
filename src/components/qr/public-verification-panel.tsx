import { useCallback, useMemo, useRef, useState } from 'react';
import { Platform, Share, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import QRCode from '@/lib/qr/encoder';
import Svg, { Path, Rect } from 'react-native-svg';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { QrCode } from 'lucide-react-native';
import { Card, PrimaryButton, SecondaryButton } from '@/components/contracthub/ui';
import { SigningConfirmation } from '@/components/signing/confirmation-dialog';
import { issueAppendixVerification, issueContractVersionVerification, issueFinalArtifactVerification } from '@/lib/qr/api';
import { publicVerificationUrl, qrError, verificationRoute } from '@/lib/qr/utils';
import type { IssuedVerification } from '@/lib/qr/types';
import { navigate } from '@/lib/navigate';

export function PublicVerificationPanel({ type, documentId, documentLabel }: { type: IssuedVerification['targetType']; documentId: string; documentLabel: string }) {
  const [issued, setIssued] = useState<IssuedVerification>();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const lock = useRef(false);
  const active = useRef<AbortController | null>(null);
  useFocusEffect(useCallback(() => {
    const controller = new AbortController(); active.current = controller; lock.current = false; setBusy(false);
    return () => controller.abort();
  }, []));
  const issue = async () => {
    const controller = active.current;
    if (lock.current || !controller || controller.signal.aborted) return;
    lock.current = true; setBusy(true); setError('');
    try {
      const result = type === 'CONTRACT_VERSION' ? await issueContractVersionVerification(documentId, controller.signal) : type === 'FINAL_ARTIFACT' ? await issueFinalArtifactVerification(documentId, controller.signal) : await issueAppendixVerification(documentId, controller.signal);
      if (controller.signal.aborted) return;
      if (result.targetType !== type || !result.verificationCode?.trim()) throw new Error('Mã xác minh trả về không hợp lệ.');
      setIssued(result); setOpen(false);
    } catch (cause) { if (!controller.signal.aborted) setError(qrError(cause).message); }
    finally { if (active.current === controller && !controller.signal.aborted) { lock.current = false; setBusy(false); } }
  };
  return <View className="gap-4"><Card className="gap-3">
    <Text className="text-sm font-bold text-slate-900">Xác minh công khai bằng QR</Text>
    <Text className="text-xs text-slate-500">Phát hành đường dẫn để người nhận tự kiểm tra {documentLabel} mà không cần tài khoản ContractHub.</Text>
    <Text className="text-xs text-slate-600">Tài liệu phải thuộc tài khoản hiện tại và có anchor đã xác nhận. Hệ thống kiểm tra lại khi phát hành.</Text>
    <PrimaryButton icon={QrCode} label={issued ? 'Thay mã QR' : 'Phát hành mã QR'} disabled={busy} onPress={() => { if (!lock.current) { setError(''); setOpen(true); } }} />
  </Card>
    {issued ? <IssuedQr key={issued.verificationCode} result={issued} /> : null}
    {open ? <SigningConfirmation title={issued ? 'Thay mã QR hiện tại?' : 'Phát hành mã QR công khai?'} busy={busy} error={error} onClose={() => { if (!lock.current) setOpen(false); }} onConfirm={() => void issue()}>
      <Text className="text-xs text-slate-600">Phát hành mã cho {documentLabel}.</Text><Text className="text-xs text-amber-700">Mỗi lần phát hành đều tạo mã mới. QR hoặc liên kết đã in, tải xuống hay chia sẻ trước đó sẽ mất hiệu lực.</Text>
    </SigningConfirmation> : null}
  </View>;
}
function IssuedQr({ result }: { result: IssuedVerification }) {
  const svg = useRef<Svg | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const active = useRef<AbortController | null>(null);
  useFocusEffect(useCallback(() => {
    const controller = new AbortController(); active.current = controller; lock.current = false; setBusy(false);
    return () => controller.abort();
  }, []));
  const qr = useMemo(() => {
    let url = '';
    try {
      url = publicVerificationUrl(result.verificationCode);
      const matrix = QRCode.create(url, { errorCorrectionLevel: 'M' }).modules;
      const margin = 2;
      let path = '';
      for (let row = 0; row < matrix.size; row++) for (let col = 0; col < matrix.size; col++) {
        if (matrix.get(row, col)) path += 'M' + (col + margin) + ',' + (row + margin) + 'h1v1h-1z';
      }
      return { url, path, size: matrix.size + margin * 2, error: '' };
    } catch (cause) { return { url, path: '', size: 0, error: url ? 'Không thể tạo ảnh QR. Liên kết vẫn có thể sao chép và chia sẻ.' : cause instanceof Error ? cause.message : 'Không thể tạo liên kết xác minh.' }; }
  }, [result.verificationCode]);
  const perform = async (action: () => Promise<void>) => {
    const controller = active.current;
    if (lock.current || !controller || controller.signal.aborted) return;
    lock.current = true; setBusy(true); setMessage('');
    try { await action(); } catch (cause) { if (!controller.signal.aborted) setMessage(cause instanceof Error ? cause.message : 'Không thể chia sẻ QR.'); }
    finally { if (active.current === controller && !controller.signal.aborted) { lock.current = false; setBusy(false); } }
  };
  const shareLink = () => perform(async () => {
    if (!qr.url) throw new Error('Không thể tạo liên kết xác minh.');
    if (Platform.OS === 'web') {
      if (!navigator.clipboard) throw new Error('Trình duyệt chưa hỗ trợ sao chép tự động. Bạn có thể sao chép liên kết bên trên.');
      await navigator.clipboard.writeText(qr.url); if (!active.current?.signal.aborted) setMessage('Đã sao chép liên kết.');
    }
    else await Share.share({ message: qr.url, title: 'Xác minh tài liệu công khai' });
  });
  const download = () => perform(async () => {
    if (!qr.url || !qr.path) throw new Error('Không thể tạo ảnh QR.');
    if (Platform.OS === 'web') {
      const url = await QRCode.toDataURL(qr.url, { errorCorrectionLevel: 'M', margin: 2, width: 320, color: { dark: '#0f172a', light: '#ffffff' } });
      if (active.current?.signal.aborted) return;
      const link = document.createElement('a'); link.href = url; link.download = 'contracthub-verification-' + result.targetType.toLowerCase() + '.png'; link.click(); return;
    }
    if (!await Sharing.isAvailableAsync()) throw new Error('Thiết bị chưa hỗ trợ chia sẻ ảnh QR.');
    const base64 = await new Promise<string>((resolve, reject) => {
      if (!svg.current) { reject(new Error('Ảnh QR chưa sẵn sàng.')); return; }
      const timer = setTimeout(() => reject(new Error('Chưa thể xuất ảnh QR. Vui lòng thử lại.')), 15000);
      try { svg.current.toDataURL(value => { clearTimeout(timer); resolve(value); }); }
      catch (cause) { clearTimeout(timer); reject(cause); }
    });
    if (active.current?.signal.aborted) return;
    const file = new File(Paths.cache, 'contracthub-qr-' + Date.now() + '.png');
    try {
      file.create(); file.write(Uint8Array.from(atob(base64.replace(/^data:image\/png;base64,/, '')), char => char.charCodeAt(0)));
      await Sharing.shareAsync(file.uri, { mimeType: 'image/png', UTI: 'public.png', dialogTitle: 'Lưu hoặc chia sẻ ảnh QR' });
    } finally { try { if (file.exists) file.delete(); } catch { /* The OS can clean up the cache. */ } }
  });
  return <Card className="gap-3"><Text className="text-sm font-bold text-slate-900">Mã QR xác minh đã sẵn sàng</Text>
    <Text className="text-xs text-slate-500">{result.targetType === 'CONTRACT_VERSION' ? 'Phiên bản hợp đồng' : result.targetType === 'FINAL_ARTIFACT' ? 'PDF ký cuối' : 'Phụ lục'} · Phát hành lúc {new Date(result.issuedAt).toLocaleString('vi-VN')}</Text>
    {qr.path ? <View className="items-center rounded-xl border border-slate-200 bg-white p-4"><Svg ref={svg} width={260} height={260} viewBox={'0 0 ' + qr.size + ' ' + qr.size} accessibilityLabel="QR xác minh tài liệu"><Rect x={0} y={0} width={qr.size} height={qr.size} fill="#ffffff" /><Path d={qr.path} fill="#0f172a" /></Svg></View> : <Text className="text-xs text-rose-600">{qr.error}</Text>}
    <Text selectable className="text-xs text-brand">{qr.url || result.verificationCode}</Text>
    {message ? <Text className="text-xs text-slate-600">{message}</Text> : null}
    <PrimaryButton label={Platform.OS === 'web' ? 'Sao chép liên kết' : 'Chia sẻ liên kết'} disabled={busy || !qr.url} onPress={() => void shareLink()} />
    <PrimaryButton label={Platform.OS === 'web' ? 'Tải ảnh QR' : 'Lưu hoặc chia sẻ ảnh QR'} disabled={busy || !qr.path} onPress={() => void download()} />
    <SecondaryButton label="Mở trang xác minh" onPress={() => { if (!lock.current) navigate(verificationRoute(result.verificationCode)); }} />
    <Text className="text-xs text-slate-500">Trang công khai chỉ hiển thị metadata tài liệu và kết quả blockchain; không hiển thị file gốc, người ký hoặc thông tin tài khoản.</Text>
  </Card>;
}
