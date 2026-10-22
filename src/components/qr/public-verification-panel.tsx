import { useCallback, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Platform, Share, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import QRCode from '@/lib/qr/encoder';
import Svg, { Path, Rect } from 'react-native-svg';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { QrCode } from 'lucide-react-native';
import { Card, PrimaryButton, SecondaryButton } from '@/components/contracthub/ui';
import { SigningConfirmation } from '@/components/signing/confirmation-dialog';
import { issueAppendixVerification, issueContractVersionVerification, issueFinalArtifactVerification, getQrPublication, changeQrPublication } from '@/lib/qr/api';
import { publicVerificationUrl, qrError, verificationRoute } from '@/lib/qr/utils';
import type { IssuedVerification, QrPublication } from '@/lib/qr/types';
import { navigate } from '@/lib/navigate';

export function PublicVerificationPanel({ type, documentId, documentLabel }: { type: IssuedVerification['targetType']; documentId: string; documentLabel: string }) {
  const [publication, setPublication] = useState<QrPublication>();
  const [action, setAction] = useState<'issue' | 'rotate' | 'revoke'>();
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const lock = useRef(false);
  const active = useRef<AbortController | null>(null);
  useFocusEffect(useCallback(() => {
    const controller = new AbortController(); active.current = controller; lock.current = false;
    setBusy(false); setLoading(true); setPublication(undefined); setAction(undefined); setError('');
    void getQrPublication(type, documentId, controller.signal).then(result => { if (!controller.signal.aborted) setPublication(result); })
      .catch(cause => { if (!controller.signal.aborted) setError(qrError(cause).message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [type, documentId, revision]));
  const confirm = async () => {
    const controller = active.current;
    if (lock.current || !controller || controller.signal.aborted || !action || !publication) return;
    lock.current = true; setBusy(true); setError('');
    try {
      let result: QrPublication;
      if (action === 'issue') {
        const issued = type === 'CONTRACT_VERSION' ? await issueContractVersionVerification(documentId, controller.signal) : type === 'FINAL_ARTIFACT' ? await issueFinalArtifactVerification(documentId, controller.signal) : await issueAppendixVerification(documentId, controller.signal);
        if (issued.targetType !== type) throw new Error('Mã QR không thuộc tài liệu đang xem.');
        // Retrieve authoritative publication state, including any still-active legacy link.
        result = await getQrPublication(type, documentId, controller.signal);
      } else {
        if (!publication.revision) throw new Error('Hãy tải lại trạng thái QR trước.');
        result = await changeQrPublication(type, documentId, action, publication.revision, controller.signal);
      }
      if (controller.signal.aborted) return;
      setPublication(result); setAction(undefined);
    } catch (cause) {
      if (controller.signal.aborted) return;
      setError(qrError(cause).message); setAction(undefined); setPublication(undefined);
      try { const result = await getQrPublication(type, documentId, controller.signal); if (!controller.signal.aborted) setPublication(result); }
      catch { /* Keep the code hidden until a successful state reload. */ }
    } finally { if (active.current === controller && !controller.signal.aborted) { lock.current = false; setBusy(false); } }
  };
  const issued: IssuedVerification | undefined = publication?.status === 'ACTIVE' && publication.verificationCode && publication.verificationPath && publication.issuedAt && publication.revision
    ? { targetType: type, verificationCode: publication.verificationCode, verificationPath: publication.verificationPath, issuedAt: publication.issuedAt, revision: publication.revision } : undefined;
  const choose = (next: 'issue' | 'rotate' | 'revoke') => { if (!lock.current) { setError(''); setAction(next); } };
  return <View className="gap-4"><Card className="gap-3">
    <Text className="text-sm font-bold text-slate-900">Xác minh công khai bằng QR</Text>
    <Text className="text-xs text-slate-500">QR cho {documentLabel} chỉ cho phép xác minh công khai; không cấp quyền tải tài liệu riêng tư.</Text>
    <Text className="text-xs text-slate-500">Mã giữ nguyên khi mở lại. Tài liệu cần có anchor đã xác nhận khi phát hành hoặc đổi mã.</Text>
    {loading ? <ActivityIndicator color="#0052cc" /> : null}
    {error ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{error}</Text> : null}
    <SecondaryButton label="Tải lại trạng thái QR" disabled={busy || loading} onPress={() => { if (!lock.current) setRevision(value => value + 1); }} />
    {publication ? <>
      <Text className="text-xs font-semibold text-slate-700">{publication.status === 'ACTIVE' ? 'Đang công khai' : publication.status === 'REVOKED' ? 'Đã thu hồi' : 'Chưa phát hành'}{publication.revision ? ' · Revision ' + publication.revision : ''}</Text>
      {publication.revokedAt ? <Text className="text-xs text-slate-500">Thu hồi lúc {new Date(publication.revokedAt).toLocaleString('vi-VN')}</Text> : null}
      {publication.legacyLinkActive ? <Text className="text-xs text-amber-700">Liên kết cũ vẫn có hiệu lực. Đổi mã hoặc thu hồi sẽ vô hiệu cả liên kết cũ.</Text> : null}
      {publication.status === 'NOT_ISSUED' || (publication.status === 'ACTIVE' && !publication.verificationCode) ? <PrimaryButton icon={QrCode} label={publication.legacyLinkActive ? 'Lấy mã QR để hiển thị' : 'Phát hành mã QR'} disabled={busy || loading} onPress={() => choose('issue')} /> : null}
      {publication.revision ? <PrimaryButton label={publication.status === 'REVOKED' ? 'Phát hành mã QR mới' : 'Đổi mã QR'} disabled={busy || loading} onPress={() => choose('rotate')} /> : null}
      {publication.status === 'ACTIVE' ? <SecondaryButton label="Thu hồi QR công khai" disabled={busy || loading} onPress={() => choose('revoke')} /> : null}
    </> : null}
  </Card>
    {issued && !busy && !loading ? <IssuedQr key={issued.verificationCode + ':' + issued.revision} result={issued} /> : null}
    {action ? <SigningConfirmation title={action === 'revoke' ? 'Thu hồi QR công khai?' : action === 'rotate' ? 'Phát hành mã QR thay thế?' : 'Phát hành mã QR công khai?'} busy={busy} error={error} onClose={() => { if (!lock.current) setAction(undefined); }} onConfirm={() => void confirm()}>
      <Text className="text-xs text-slate-600">{documentLabel}</Text>
      <Text className="text-xs text-amber-700">{action === 'revoke' ? 'Tất cả QR và liên kết công khai hiện tại sẽ ngừng hoạt động. Tài liệu, chữ ký, bằng chứng blockchain và quyền nhận PDF cuối của khách được giữ nguyên.' : action === 'rotate' ? 'Mã mới sẽ vô hiệu mọi QR và liên kết cũ. Chỉ xác nhận khi bạn muốn thay thế mã đang sử dụng.' : 'Hệ thống lấy hoặc tạo mã ổn định. Thao tác này không đổi mã đã phát hành và không vô hiệu liên kết cũ.'}</Text>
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
