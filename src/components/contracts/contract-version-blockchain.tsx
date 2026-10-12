import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import { ShieldCheck, Upload } from 'lucide-react-native';
import { Card, PrimaryButton, SecondaryButton } from '@/components/contracthub/ui';
import { SigningConfirmation } from '@/components/signing/confirmation-dialog';
import { anchorContract, verifyContractVersion, verifyContractVersionFile } from '@/lib/blockchain/api';
import { blockchainError, chainTimestamp, contractAnchorDisabledReason, pendingAnchor, uncertainAnchorError, verificationLabel } from '@/lib/blockchain/utils';
import { useVersionAnchor } from '@/lib/blockchain/use-version-anchor';
import { validateDocument } from '@/lib/contracts/api';
import type { Contract, ContractVersion } from '@/lib/contracts/types';
import type { VersionAnchor, VersionVerification } from '@/lib/blockchain/types';

export function ContractVersionBlockchain({ contract, version }: { contract: Contract; version: ContractVersion }) {
  const anchor = useVersionAnchor(version.id);
  const [file, setFile] = useState<DocumentPicker.DocumentPickerAsset>();
  const [result, setResult] = useState<VersionVerification>();
  const [busy, setBusy] = useState<'anchor' | 'stored' | 'file' | 'pick' | ''>('');
  const [error, setError] = useState('');
  const [dialogError, setDialogError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [uncertain, setUncertain] = useState(false);
  const lock = useRef(false);
  const active = useRef<AbortController | null>(null);
  const manualCheck = useRef(false);
  useEffect(() => {
    if (manualCheck.current && !anchor.loading && !anchor.error) { manualCheck.current = false; setUncertain(false); }
  }, [anchor.loading, anchor.error]);
  useFocusEffect(useCallback(() => {
    const controller = new AbortController(); active.current = controller; lock.current = false; setBusy('');
    return () => controller.abort();
  }, []));
  const disabledReason = contract.signingVersionId !== version.id ? 'Chỉ phiên bản ký đã cố định được ghi nhận blockchain.'
    : anchor.anchor?.status === 'CONFIRMED' ? 'Phiên bản này đã được ghi nhận trên blockchain.'
    : pendingAnchor(anchor.anchor) ? 'Giao dịch blockchain đang được xử lý.'
    : uncertain ? 'Hãy kiểm tra trạng thái và xác minh trước khi gửi lại.' : contractAnchorDisabledReason(contract.status);
  const controllerForAction = () => {
    const controller = active.current;
    return !lock.current && controller && !controller.signal.aborted ? controller : null;
  };
  const pick = async () => {
    const controller = controllerForAction(); if (!controller) return;
    lock.current = true; setBusy('pick');
    try {
      const picked = await DocumentPicker.getDocumentAsync({ type: ['application/pdf', 'image/png', 'image/jpeg'], copyToCacheDirectory: true, multiple: false });
      if (controller.signal.aborted || picked.canceled) return;
      setResult(undefined); setFile(undefined); validateDocument(picked.assets[0]); setFile(picked.assets[0]); setError('');
    } catch (cause) { if (!controller.signal.aborted) setError(blockchainError(cause)); }
    finally { if (active.current === controller && !controller.signal.aborted) { lock.current = false; setBusy(''); } }
  };
  const verify = async (uploaded: boolean) => {
    const controller = controllerForAction(); if (!controller) return;
    if (uploaded) {
      try { if (!file) throw new Error('Vui lòng chọn file cần đối chiếu.'); validateDocument(file); }
      catch (cause) { setError(blockchainError(cause)); return; }
    }
    lock.current = true; setBusy(uploaded ? 'file' : 'stored'); setError(''); setResult(undefined);
    try {
      const verified = uploaded ? await verifyContractVersionFile(version.id, file!, controller.signal) : await verifyContractVersion(version.id, controller.signal);
      if (controller.signal.aborted) return;
      if (verified.contractVersionId !== version.id || verified.contractId !== contract.id) throw new Error('Kết quả xác minh không thuộc phiên bản này.');
      setResult(verified); setUncertain(false); anchor.refresh();
    } catch (cause) { if (!controller.signal.aborted) setError(blockchainError(cause)); }
    finally { if (active.current === controller && !controller.signal.aborted) { lock.current = false; setBusy(''); } }
  };
  const submitAnchor = async () => {
    const controller = controllerForAction(); if (!controller) return;
    if (disabledReason || anchor.loading || anchor.error) { setDialogError(disabledReason ?? 'Hãy tải lại trạng thái blockchain trước khi gửi.'); return; }
    lock.current = true; setBusy('anchor'); setDialogError(''); setResult(undefined);
    try {
      const batch = await anchorContract(contract.id, controller.signal);
      if (controller.signal.aborted) return;
      if (batch.contractVersionId !== version.id || batch.targetType !== 'CONTRACT_VERSION') {
        setUncertain(true); throw new Error('Giao dịch trả về không thuộc phiên bản đang xem. Hãy tải lại hợp đồng và trạng thái blockchain.');
      }
      anchor.accept(batch); setConfirmOpen(false); setUncertain(false);
    } catch (cause) {
      if (!controller.signal.aborted) { setDialogError(blockchainError(cause, true)); if (uncertainAnchorError(cause)) setUncertain(true); anchor.refresh(); }
    } finally { if (active.current === controller && !controller.signal.aborted) { lock.current = false; setBusy(''); } }
  };
  const refresh = () => { if (!lock.current && !anchor.loading) { manualCheck.current = true; setError(''); anchor.refresh(); } };
  return <View className="gap-4">
    <Card className="gap-3">
      <Text className="text-sm font-bold text-slate-900">Xác thực và blockchain</Text>
      <Text className="text-xs text-slate-500">Ghi nhận phiên bản {version.versionNumber} bằng SHA-256 đã lưu hoặc kiểm tra tính toàn vẹn với dữ liệu blockchain.</Text>
      {anchor.loading ? <ActivityIndicator color="#0052cc" /> : null}
      {anchor.error ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{anchor.error}</Text> : !anchor.loading && !anchor.anchor ? <Text className="text-xs text-slate-500">Phiên bản chưa có bản ghi blockchain.</Text> : null}
      <SecondaryButton label="Kiểm tra lại trạng thái blockchain" onPress={refresh} />
      <PrimaryButton label={busy === 'stored' ? 'Đang xác minh...' : 'Xác minh dữ liệu lưu'} icon={ShieldCheck} disabled={Boolean(busy)} onPress={() => void verify(false)} />
      <PrimaryButton label={busy === 'anchor' ? 'Đang gửi giao dịch...' : 'Ghi nhận blockchain'} disabled={Boolean(busy) || anchor.loading || Boolean(anchor.error) || Boolean(disabledReason)} onPress={() => { if (!lock.current) { setDialogError(''); setConfirmOpen(true); } }} />
      {disabledReason ? <Text className="text-xs text-amber-700">{disabledReason}</Text> : null}
    </Card>
    <Card className="gap-3">
      <Text className="text-sm font-semibold text-slate-900">Đối chiếu file tài liệu</Text>
      <Text className="text-xs text-slate-500">Tải file lên để tính SHA-256 và đối chiếu với bản ghi đã xác nhận. File không được lưu lại. PDF, PNG hoặc JPEG; tối đa 20 MiB.</Text>
      <PrimaryButton label={busy === 'pick' ? 'Đang chọn...' : file?.name ?? 'Chọn file cần đối chiếu'} icon={Upload} disabled={Boolean(busy)} onPress={() => void pick()} />
      {file ? <><Text className="text-[11px] text-slate-500">{((file.file?.size ?? file.size ?? 0) / 1024 / 1024).toFixed(2)} MiB</Text><SecondaryButton label="Bỏ file đã chọn" onPress={() => { if (!lock.current) { setFile(undefined); setResult(undefined); setError(''); } }} /></> : null}
      <PrimaryButton label={busy === 'file' ? 'Đang xác minh...' : 'Xác minh file'} disabled={Boolean(busy) || !file} onPress={() => void verify(true)} />
    </Card>
    {error ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{error}</Text> : null}
    {anchor.anchor ? <AnchorResult result={anchor.anchor} /> : null}
    {result ? <VerificationResult result={result} /> : null}
    {confirmOpen ? <SigningConfirmation title={'Ghi nhận phiên bản ' + version.versionNumber + ' trên blockchain?'} error={dialogError} busy={busy === 'anchor'} disabled={Boolean(disabledReason) || anchor.loading || Boolean(anchor.error)} onClose={() => { if (!lock.current) setConfirmOpen(false); }} onConfirm={() => void submitAnchor()}>
      <Text className="text-xs text-slate-600">Hệ thống dùng SHA-256 đã lưu để tạo Merkle root và gửi giao dịch. Nội dung tài liệu không được đưa trực tiếp lên blockchain.</Text><Text selectable className="font-mono text-[11px] text-slate-500">{version.fileHash}</Text><Text className="text-xs text-amber-700">Giao dịch không nên gửi lặp lại. Nếu hết thời gian chờ, hãy kiểm tra trạng thái và xác minh trước khi thử lại.</Text>
    </SigningConfirmation> : null}
  </View>;
}
function Value({ label, value }: { label: string; value?: string | number | null }) {
  return <View className="gap-1"><Text className="text-[11px] text-slate-500">{label}</Text><Text selectable className="font-mono text-xs text-slate-700">{value ?? 'Chưa ghi nhận'}</Text></View>;
}
function AnchorResult({ result }: { result: VersionAnchor }) {
  const labels = { PENDING: 'Đang chuẩn bị', SUBMITTED: 'Đã gửi giao dịch', CONFIRMED: 'Đã xác nhận', FAILED: 'Không thành công' };
  const strategies = { INDIVIDUAL: 'Ghi nhận riêng lẻ', FIXED_BATCH: 'Lô cố định', ADAPTIVE_BATCH: 'Lô thích ứng' };
  return <Card className="gap-3"><Text className="text-sm font-bold text-slate-900">Kết quả ghi nhận blockchain</Text><Text className={result.status === 'CONFIRMED' ? 'text-xs font-semibold text-emerald-700' : result.status === 'FAILED' ? 'text-xs font-semibold text-rose-600' : 'text-xs font-semibold text-brand'}>{labels[result.status]}</Text>
    <Value label="Chiến lược" value={strategies[result.strategy]} /><Value label="Số block" value={result.blockNumber} /><Value label="Gas đã dùng" value={result.gasUsed} /><Value label="Mạng / Chain ID" value={result.networkKey && result.chainId ? result.networkKey + ' / ' + result.chainId : null} /><Value label="Confirmations" value={result.observedConfirmations + '/' + result.requiredConfirmations} /><Value label="Thời điểm xác nhận" value={result.confirmedAt ? new Date(result.confirmedAt).toLocaleString('vi-VN') : null} />
    <Value label="Merkle root" value={result.merkleRoot} /><Value label="Transaction hash" value={result.txHash} /><Value label="Contract registry" value={result.contractAddress} />
    {result.errorMessage ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{result.failureCode ? result.failureCode + ': ' : ''}{result.errorMessage}</Text> : null}
  </Card>;
}
function Check({ label, value }: { label: string; value: boolean | null }) {
  return <View className="flex-row items-start justify-between gap-3"><Text className="flex-1 text-xs text-slate-600">{label}</Text><Text className={`text-xs font-semibold ${value === true ? 'text-emerald-700' : value === false ? 'text-rose-600' : 'text-slate-500'}`}>{value === true ? 'Đạt' : value === false ? 'Không đạt' : 'Chưa đối chiếu'}</Text></View>;
}
function VerificationResult({ result }: { result: VersionVerification }) {
  const uploaded = result.uploadedFileHash !== null;
  return <Card className="gap-3"><Text className="text-sm font-bold text-slate-900">{uploaded ? 'Kết quả đối chiếu file và blockchain' : 'Kết quả xác minh bản ghi gốc'}</Text><Text className={`text-xs font-semibold ${result.verified ? 'text-emerald-700' : 'text-rose-600'}`}>{verificationLabel(result)}</Text>
    <Text className="text-xs font-semibold text-slate-800">File bạn tải lên</Text><Text className="text-xs text-slate-500">{uploaded ? 'Các mục này đánh giá file vừa chọn.' : 'Chưa có file nào được tải lên. Kết quả bản ghi gốc chưa xác nhận bản tài liệu bạn đang giữ.'}</Text>
    <Check label="File tải lên khớp phiên bản gốc" value={result.checks.uploadedFileMatchesVersion} />{uploaded ? <Check label="File tải lên khớp Merkle proof" value={result.checks.merkleProofValid} /> : null}
    <Text className="text-xs font-semibold text-slate-800">Bản ghi gốc và blockchain</Text><Text className="text-xs text-slate-500">Các mục Đạt ở đây xác nhận hash đã lưu và giao dịch; chúng không có nghĩa file tải lên đã khớp.</Text>
    <Check label="Hash tài liệu gốc khớp anchor" value={result.checks.fileHashMatchesAnchor} />{!uploaded ? <Check label="Merkle proof của bản ghi gốc hợp lệ" value={result.checks.merkleProofValid} /> : null}<Check label="Giao dịch đã xác nhận" value={result.checks.transactionConfirmed} /><Check label="Merkle root trên chain khớp" value={result.checks.onChainRootMatches} />
    <Value label="SHA-256 tài liệu gốc đã lưu" value={result.fileHash} />{uploaded ? <Value label="SHA-256 file tải lên" value={result.uploadedFileHash} /> : null}<Value label="Merkle root" value={result.merkleRoot} /><Value label="Transaction hash" value={result.txHash} /><Value label="Batch trên chain" value={result.chainBatchId} /><Value label="Thời điểm trên chain" value={chainTimestamp(result.chainTimestamp)} /><Value label="Địa chỉ thực thi" value={result.executor} />
  </Card>;
}
