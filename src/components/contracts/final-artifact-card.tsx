import { RootCertificateHelp } from '@/components/digital-signature/root-certificate-help';
import { PADES_FORMAT_VERSION } from '@/lib/final-artifacts/types';
import { GuestDocumentDelivery } from './guest-document-delivery';
import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import { Download, RefreshCw, ShieldCheck, Upload } from 'lucide-react-native';
import Toast from 'react-native-toast-message';
import { Card, PrimaryButton, SecondaryButton } from '@/components/contracthub/ui';
import { openDocument } from '@/lib/contracts/api';
import type { Contract } from '@/lib/contracts/types';
import { blockchainError } from '@/lib/blockchain/utils';
import { validateVerificationFile } from '@/lib/blockchain/verification-file';
import { VerificationResult } from './contract-version-blockchain';
import { PublicVerificationPanel } from '@/components/qr/public-verification-panel';
import { checkArtifact, checkArtifactVerification, generateFinalArtifact, verifyFinalArtifact, verifyFinalArtifactFile } from '@/lib/final-artifacts/api';
import { useFinalArtifact } from '@/lib/final-artifacts/use-final-artifact';
import type { FinalArtifactTarget, FinalArtifactVerification } from '@/lib/final-artifacts/types';

export function FinalArtifactCard({ targetType, documentId, documentLabel, finalizationStatus, finalizationAttempts, finalizationError, onGenerationSettled }: {
  targetType: FinalArtifactTarget; documentId: string; documentLabel: string;
  finalizationStatus: Contract['finalizationStatus']; finalizationAttempts: number; finalizationError: string | null;
  onGenerationSettled: () => void;
}) {
  const resource = useFinalArtifact(targetType, documentId);
  const [busy, setBusy] = useState<'generate' | 'verify' | 'file' | 'pick' | ''>('');
  const [error, setError] = useState('');
  const [result, setResult] = useState<FinalArtifactVerification>();
  const [file, setFile] = useState<DocumentPicker.DocumentPickerAsset>();
  const lock = useRef(false);
  const active = useRef<AbortController | null>(null);
  useFocusEffect(useCallback(() => {
    const controller = new AbortController(); active.current = controller; lock.current = false; setBusy(''); setResult(undefined); setFile(undefined); setError('');
    return () => controller.abort();
  }, [targetType, documentId]));
  const generate = async () => {
    const controller = active.current;
    if (lock.current || !controller || controller.signal.aborted || finalizationStatus !== 'FAILED' || resource.artifact) return;
    lock.current = true; setBusy('generate'); setError(''); setResult(undefined);
    try {
      const artifact = checkArtifact(await generateFinalArtifact(targetType, documentId, controller.signal), targetType, documentId);
      if (controller.signal.aborted) return;
      resource.accept(artifact); Toast.show({ type: 'success', text1: 'PDF ký cuối đã sẵn sàng.' });
    } catch (cause) { if (!controller.signal.aborted) setError(blockchainError(cause, false, 50)); }
    finally {
      if (active.current === controller && !controller.signal.aborted) { lock.current = false; setBusy(''); onGenerationSettled(); }
    }
  };
  const verify = async (uploaded = false) => {
    const controller = active.current;
    const artifact = resource.artifact;
    if (lock.current || !artifact || !controller || controller.signal.aborted) return;
    if (uploaded && !file) return;
    lock.current = true; setBusy(uploaded ? 'file' : 'verify'); setError(''); setResult(undefined);
    try {
      const verified = uploaded ? await verifyFinalArtifactFile(artifact.id, file!, controller.signal) : await verifyFinalArtifact(artifact.id, controller.signal);
      if (controller.signal.aborted) return;
      setResult(checkArtifactVerification(verified, artifact, targetType, documentId));
    } catch (cause) { if (!controller.signal.aborted) setError(blockchainError(cause, false, 50)); }
    finally { if (active.current === controller && !controller.signal.aborted) { lock.current = false; setBusy(''); } }
  };
  const pick = async () => {
    const controller = active.current;
    if (lock.current || !controller || controller.signal.aborted) return;
    lock.current = true; setBusy('pick'); setError('');
    try {
      const selected = await DocumentPicker.getDocumentAsync({ type: ['application/pdf'], copyToCacheDirectory: true, multiple: false });
      if (controller.signal.aborted || selected.canceled) return;
      setResult(undefined); setFile(undefined); validateVerificationFile(selected.assets[0], true); setFile(selected.assets[0]);
    } catch (cause) { if (!controller.signal.aborted) setError(blockchainError(cause, false, 50)); }
    finally { if (active.current === controller && !controller.signal.aborted) { lock.current = false; setBusy(''); } }
  };
  const open = async () => {
    if (!resource.artifact || lock.current) return;
    const controller = active.current;
    try { await openDocument(resource.artifact.fileUrl); } catch (cause) { if (controller && !controller.signal.aborted) setError(blockchainError(cause)); }
  };
  const artifact = resource.artifact;
  const isPades = artifact?.formatVersion === PADES_FORMAT_VERSION;
  return <Card className="gap-3">
    <Text className="text-sm font-bold text-slate-900">{isPades ? 'PDF đã ký số' : 'Gói PDF bằng chứng ký'}</Text>
    <Text className="text-xs text-slate-500">{isPades ? 'PDF của ' + documentLabel + ' mang chữ ký số PAdES của từng người ký. Mỗi chữ ký được nối tiếp để bảo toàn các chữ ký trước, kèm dấu thời gian khi có. Chứng thư do CA nội bộ cấp, không phải tổ chức chứng thực được cấp phép. File nguồn nguyên byte được đính kèm để đối chiếu hash.' : 'Tài liệu nguồn cùng hồ sơ bằng chứng ký của ' + documentLabel + '. PDF bằng chứng kiểu cũ chứa ảnh chữ ký và các trang bằng chứng riêng, không có chữ ký số PAdES; file nguồn nguyên byte được đính kèm để đối chiếu hash.'}</Text>
    {resource.loading ? <ActivityIndicator color="#0052cc" /> : null}
    {resource.error ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{resource.error}</Text> : null}
    {error ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{error}</Text> : null}
    <SecondaryButton label="Kiểm tra lại PDF cuối" onPress={() => { if (!lock.current) resource.refresh(); }} />
    {artifact ? <>
      <Text className="text-xs font-semibold text-emerald-700">Đã hoàn tất · {new Date(artifact.generatedAt).toLocaleString('vi-VN')} · {artifact.evidence.length} người ký</Text>
      <Hash label="SHA-256 tài liệu nguồn" value={artifact.sourceFileHash} /><Hash label="SHA-256 PDF cuối" value={artifact.fileHash} /><Hash label="SHA-256 bằng chứng" value={artifact.evidenceHash} />
      <Text className="text-xs font-semibold text-slate-800">{isPades ? 'Người ký và chứng thư số' : 'Bằng chứng người ký'}</Text>
      {artifact.evidence.map(evidence => <View key={evidence.id} className="gap-1 rounded-xl border border-slate-200 bg-slate-50 p-3"><Text className="text-xs font-semibold text-slate-800">{evidence.fullName}</Text><Text className="text-[11px] text-slate-500">{evidence.email}{evidence.signerRole ? ' · ' + evidence.signerRole : ''}</Text><Text className="text-[11px] text-slate-500">{evidence.authorizationMethod === 'GUEST_OTP' ? 'Khách xác thực OTP' : 'Tài khoản đăng nhập'} · {new Date(evidence.signedAt).toLocaleString('vi-VN')}</Text>{evidence.certificateSerial ? <Text selectable className="text-[11px] text-slate-600">Chứng thư: {evidence.certificateSerial}{evidence.padesLevel ? ' · PAdES ' + evidence.padesLevel : ''}</Text> : null}{evidence.timestampAt ? <Text className="text-[11px] text-slate-600">Dấu thời gian: {new Date(evidence.timestampAt).toLocaleString('vi-VN')}</Text> : null}</View>)}
      {isPades ? <RootCertificateHelp /> : null}
      <SecondaryButton label="Xem hoặc tải PDF cuối" icon={Download} onPress={() => void open()} />
      <PrimaryButton label={busy === 'verify' ? 'Đang xác thực...' : 'Xác thực PDF cuối trên blockchain'} icon={ShieldCheck} disabled={Boolean(busy)} onPress={() => void verify()} />
      <Text className="text-xs text-slate-500">Đối chiếu bản PDF ký cuối bạn đang giữ, tối đa 50 MiB. Hãy chọn PDF cuối có bằng chứng ký, thay vì tài liệu nguồn.</Text>
      <SecondaryButton label={busy === 'pick' ? 'Đang chọn...' : file?.name ?? 'Chọn PDF cuối để đối chiếu'} icon={Upload} disabled={Boolean(busy)} onPress={() => void pick()} />
      {file ? <SecondaryButton label="Bỏ file đã chọn" disabled={Boolean(busy)} onPress={() => { if (!lock.current) { setFile(undefined); setResult(undefined); } }} /> : null}
      <PrimaryButton label={busy === 'file' ? 'Đang xác minh...' : 'Xác minh file PDF cuối'} icon={ShieldCheck} disabled={Boolean(busy) || !file} onPress={() => void verify(true)} />
      <GuestDocumentDelivery key={'delivery-' + artifact.id} artifactId={artifact.id} />
      <PublicVerificationPanel key={artifact.id} type="FINAL_ARTIFACT" documentId={artifact.id} documentLabel={'PDF ký cuối của ' + documentLabel} />
    </> : <>
      <Text className={`text-xs font-semibold ${finalizationStatus === 'FAILED' ? 'text-rose-600' : 'text-brand'}`}>{finalizationStatus === 'FAILED' ? 'Tạo PDF cuối thất bại' : 'PDF cuối đang được tạo'}</Text>
      <Text className="text-xs text-slate-500">{finalizationError ?? 'Hệ thống sẽ tạo PDF sau khi tất cả người ký hoàn tất.'}{finalizationAttempts > 0 ? ' Đã thử ' + finalizationAttempts + ' lần.' : ''}</Text>
      {finalizationStatus === 'FAILED' ? <PrimaryButton label={busy === 'generate' ? 'Đang tạo lại...' : 'Tạo lại PDF cuối'} icon={RefreshCw} disabled={Boolean(busy) || resource.loading} onPress={() => void generate()} /> : null}
    </>}
    {result ? <VerificationResult result={result} /> : null}
  </Card>;
}
function Hash({ label, value }: { label: string; value: string }) {
  return <View className="gap-1"><Text className="text-[11px] text-slate-500">{label}</Text><Text selectable className="font-mono text-[11px] text-slate-700">{value}</Text></View>;
}
