import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Download, RefreshCw, ShieldCheck } from 'lucide-react-native';
import Toast from 'react-native-toast-message';
import { Card, PrimaryButton, SecondaryButton } from '@/components/contracthub/ui';
import { openDocument } from '@/lib/contracts/api';
import type { Contract } from '@/lib/contracts/types';
import { blockchainError } from '@/lib/blockchain/utils';
import { checkArtifact, generateFinalArtifact, verifyFinalArtifact } from '@/lib/final-artifacts/api';
import { useFinalArtifact } from '@/lib/final-artifacts/use-final-artifact';
import type { FinalArtifactTarget, FinalArtifactVerification } from '@/lib/final-artifacts/types';

export function FinalArtifactCard({ targetType, documentId, documentLabel, finalizationStatus, finalizationAttempts, finalizationError, onGenerationSettled }: {
  targetType: FinalArtifactTarget; documentId: string; documentLabel: string;
  finalizationStatus: Contract['finalizationStatus']; finalizationAttempts: number; finalizationError: string | null;
  onGenerationSettled: () => void;
}) {
  const resource = useFinalArtifact(targetType, documentId);
  const [busy, setBusy] = useState<'generate' | 'verify' | ''>('');
  const [error, setError] = useState('');
  const [result, setResult] = useState<FinalArtifactVerification>();
  const lock = useRef(false);
  const active = useRef<AbortController | null>(null);
  useFocusEffect(useCallback(() => {
    const controller = new AbortController(); active.current = controller; lock.current = false; setBusy('');
    return () => controller.abort();
  }, []));
  const generate = async () => {
    const controller = active.current;
    if (lock.current || !controller || controller.signal.aborted || finalizationStatus !== 'FAILED' || resource.artifact) return;
    lock.current = true; setBusy('generate'); setError(''); setResult(undefined);
    try {
      const artifact = checkArtifact(await generateFinalArtifact(targetType, documentId, controller.signal), targetType, documentId);
      if (controller.signal.aborted) return;
      resource.accept(artifact); Toast.show({ type: 'success', text1: 'PDF ký cuối đã sẵn sàng.' });
    } catch (cause) { if (!controller.signal.aborted) setError(blockchainError(cause)); }
    finally {
      if (active.current === controller && !controller.signal.aborted) { lock.current = false; setBusy(''); onGenerationSettled(); }
    }
  };
  const verify = async () => {
    const controller = active.current;
    const artifact = resource.artifact;
    if (lock.current || !artifact || !controller || controller.signal.aborted) return;
    lock.current = true; setBusy('verify'); setError(''); setResult(undefined);
    try {
      const verified = await verifyFinalArtifact(artifact.id, controller.signal);
      if (controller.signal.aborted) return;
      if (verified.finalArtifactId !== artifact.id) throw new Error('Kết quả xác minh không thuộc PDF cuối này.');
      setResult(verified);
    } catch (cause) { if (!controller.signal.aborted) setError(blockchainError(cause)); }
    finally { if (active.current === controller && !controller.signal.aborted) { lock.current = false; setBusy(''); } }
  };
  const open = async () => {
    if (!resource.artifact || lock.current) return;
    const controller = active.current;
    try { await openDocument(resource.artifact.fileUrl); } catch (cause) { if (controller && !controller.signal.aborted) setError(blockchainError(cause)); }
  };
  const artifact = resource.artifact;
  return <Card className="gap-3">
    <Text className="text-sm font-bold text-slate-900">Gói PDF bằng chứng ký</Text>
    <Text className="text-xs text-slate-500">Tài liệu nguồn cùng hồ sơ bằng chứng ký của {documentLabel}. PDF chứa các trang bằng chứng riêng và đính kèm file nguồn nguyên byte để đối chiếu hash.</Text>
    {resource.loading ? <ActivityIndicator color="#0052cc" /> : null}
    {resource.error ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{resource.error}</Text> : null}
    {error ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{error}</Text> : null}
    <SecondaryButton label="Kiểm tra lại PDF cuối" onPress={() => { if (!lock.current) resource.refresh(); }} />
    {artifact ? <>
      <Text className="text-xs font-semibold text-emerald-700">Đã hoàn tất · {new Date(artifact.generatedAt).toLocaleString('vi-VN')} · {artifact.evidence.length} người ký</Text>
      <Hash label="SHA-256 tài liệu nguồn" value={artifact.sourceFileHash} /><Hash label="SHA-256 PDF cuối" value={artifact.fileHash} /><Hash label="SHA-256 bằng chứng" value={artifact.evidenceHash} />
      <Text className="text-xs font-semibold text-slate-800">Bằng chứng người ký</Text>
      {artifact.evidence.map(evidence => <View key={evidence.id} className="gap-1 rounded-xl border border-slate-200 bg-slate-50 p-3"><Text className="text-xs font-semibold text-slate-800">{evidence.fullName}</Text><Text className="text-[11px] text-slate-500">{evidence.email}{evidence.signerRole ? ' · ' + evidence.signerRole : ''}</Text><Text className="text-[11px] text-slate-500">{evidence.authorizationMethod === 'GUEST_OTP' ? 'Khách xác thực OTP' : 'Tài khoản đăng nhập'} · {new Date(evidence.signedAt).toLocaleString('vi-VN')}</Text></View>)}
      <SecondaryButton label="Xem hoặc tải PDF cuối" icon={Download} onPress={() => void open()} />
      <PrimaryButton label={busy === 'verify' ? 'Đang xác thực...' : 'Xác thực PDF cuối trên blockchain'} icon={ShieldCheck} disabled={Boolean(busy)} onPress={() => void verify()} />
    </> : <>
      <Text className={`text-xs font-semibold ${finalizationStatus === 'FAILED' ? 'text-rose-600' : 'text-brand'}`}>{finalizationStatus === 'FAILED' ? 'Tạo PDF cuối thất bại' : 'PDF cuối đang được tạo'}</Text>
      <Text className="text-xs text-slate-500">{finalizationError ?? 'Hệ thống sẽ tạo PDF sau khi tất cả người ký hoàn tất.'}{finalizationAttempts > 0 ? ' Đã thử ' + finalizationAttempts + ' lần.' : ''}</Text>
      {finalizationStatus === 'FAILED' ? <PrimaryButton label={busy === 'generate' ? 'Đang tạo lại...' : 'Tạo lại PDF cuối'} icon={RefreshCw} disabled={Boolean(busy) || resource.loading} onPress={() => void generate()} /> : null}
    </>}
    {result ? <View className="gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3"><Text className={`text-xs font-semibold ${result.verified ? 'text-emerald-700' : 'text-rose-600'}`}>{result.verified ? 'PDF cuối khớp blockchain' : 'PDF cuối chưa đạt xác thực'}</Text>
      <Check label="Hash PDF cuối khớp anchor" value={result.checks.fileHashMatchesAnchor} /><Check label="Merkle proof hợp lệ" value={result.checks.merkleProofValid} /><Check label="Giao dịch đã xác nhận" value={result.checks.transactionConfirmed} /><Check label="Merkle root trên chain khớp" value={result.checks.onChainRootMatches} />
      <Hash label="SHA-256 PDF cuối" value={result.fileHash} /><Hash label="Merkle root" value={result.merkleRoot} /><Hash label="Transaction hash" value={result.txHash} />
    </View> : null}
  </Card>;
}
function Hash({ label, value }: { label: string; value: string }) {
  return <View className="gap-1"><Text className="text-[11px] text-slate-500">{label}</Text><Text selectable className="font-mono text-[11px] text-slate-700">{value}</Text></View>;
}
function Check({ label, value }: { label: string; value: boolean }) {
  return <View className="flex-row justify-between gap-3"><Text className="flex-1 text-xs text-slate-600">{label}</Text><Text className={`text-xs font-semibold ${value ? 'text-emerald-700' : 'text-rose-600'}`}>{value ? 'Đạt' : 'Không đạt'}</Text></View>;
}
