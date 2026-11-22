import { PdfSignatureResults } from '@/components/digital-signature/pdf-signature-results';
import { RootCertificateHelp } from '@/components/digital-signature/root-certificate-help';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import { ShieldCheck, Upload } from 'lucide-react-native';
import { Card, PrimaryButton, SecondaryButton } from '@/components/contracthub/ui';
import { SigningConfirmation } from '@/components/signing/confirmation-dialog';
import { anchorAppendix, anchorContract, releaseMissingAnchor, verifyAppendix, verifyAppendixFile, verifyContractVersion, verifyContractVersionFile } from '@/lib/blockchain/api';
import { appendixAnchorDisabledReason, blockchainError, blockchainStatusLabel, chainTimestamp, contractAnchorDisabledReason, pendingAnchor, uncertainAnchorError, uploadedFileMatches, verificationLabel } from '@/lib/blockchain/utils';
import { useDocumentAnchor } from '@/lib/blockchain/use-version-anchor';
import { validateDocument } from '@/lib/contracts/api';
import type { Contract, ContractVersion } from '@/lib/contracts/types';
import type { DocumentAnchor, DocumentVerification } from '@/lib/blockchain/types';

export function ContractVersionBlockchain({ contract, version }: { contract: Contract; version: ContractVersion }) {
  return <DocumentBlockchain type="CONTRACT_VERSION" documentId={version.id} contractId={contract.id} label={'phiên bản ' + version.versionNumber} fileHash={version.fileHash}
    policyReason={contract.signingVersionId !== version.id ? 'Chỉ phiên bản ký đã cố định được ghi nhận blockchain.' : contractAnchorDisabledReason(contract.status)} />;
}
export function AppendixBlockchain({ appendix }: { appendix: import('@/lib/appendices/types').Appendix }) {
  return <DocumentBlockchain type="APPENDIX" documentId={appendix.id} contractId={appendix.contractId} label={'phụ lục ' + appendix.code} fileHash={appendix.fileHash} policyReason={appendixAnchorDisabledReason(appendix.status)} />;
}
function DocumentBlockchain({ type, documentId, contractId, label, fileHash, policyReason }: {
  type: 'CONTRACT_VERSION' | 'APPENDIX'; documentId: string; contractId: string; label: string; fileHash: string; policyReason?: string;
}) {
  const anchor = useDocumentAnchor(type, documentId);
  const [file, setFile] = useState<DocumentPicker.DocumentPickerAsset>();
  const [result, setResult] = useState<DocumentVerification>();
  const [busy, setBusy] = useState<'anchor' | 'stored' | 'file' | 'pick' | 'recover' | ''>('');
  const [error, setError] = useState('');
  const [dialogError, setDialogError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [recoverOpen, setRecoverOpen] = useState(false);
  const [uncertain, setUncertain] = useState(false);
  const lock = useRef(false);
  const active = useRef<AbortController | null>(null);
  const manualCheck = useRef(false);
  useEffect(() => {
    if (manualCheck.current && !anchor.loading && !anchor.error) { manualCheck.current = false; setUncertain(false); }
  }, [anchor.loading, anchor.error]);
  useFocusEffect(useCallback(() => {
    const controller = new AbortController(); active.current = controller; lock.current = false; setBusy(''); setResult(undefined); setError('');
    return () => controller.abort();
  }, []));
  const disabledReason = anchor.anchor?.status === 'CONFIRMED' && anchor.anchor.isCurrentDeployment !== false ? 'Tài liệu này đã được ghi nhận trên blockchain.'
    : pendingAnchor(anchor.anchor) ? 'Giao dịch blockchain đang được xử lý.'
    : uncertain ? 'Hãy kiểm tra trạng thái và xác minh trước khi gửi lại.' : policyReason;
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
      const verified = uploaded ? (type === 'CONTRACT_VERSION' ? await verifyContractVersionFile(documentId, file!, controller.signal) : await verifyAppendixFile(documentId, file!, controller.signal)) : (type === 'CONTRACT_VERSION' ? await verifyContractVersion(documentId, controller.signal) : await verifyAppendix(documentId, controller.signal));
      if (controller.signal.aborted) return;
      if (('contractVersionId' in verified ? verified.contractVersionId : verified.appendixId) !== documentId || verified.contractId !== contractId || verified.fileHash.toLowerCase() !== fileHash.toLowerCase()) throw new Error('Kết quả xác minh không thuộc tài liệu đang xem. Hãy tải lại dữ liệu.');
      setResult(verified); setUncertain(false); anchor.refresh();
    } catch (cause) { if (!controller.signal.aborted) setError(blockchainError(cause)); }
    finally { if (active.current === controller && !controller.signal.aborted) { lock.current = false; setBusy(''); } }
  };
  const submitAnchor = async () => {
    const controller = controllerForAction(); if (!controller) return;
    if (disabledReason || anchor.loading || anchor.error) { setDialogError(disabledReason ?? 'Hãy tải lại trạng thái blockchain trước khi gửi.'); return; }
    lock.current = true; setBusy('anchor'); setDialogError(''); setResult(undefined);
    try {
      const batch = type === 'CONTRACT_VERSION' ? await anchorContract(contractId, controller.signal) : await anchorAppendix(documentId, controller.signal);
      if (controller.signal.aborted) return;
      if (batch.targetType !== type || (batch.targetType === 'CONTRACT_VERSION' ? batch.contractVersionId : batch.appendixId) !== documentId) {
        setUncertain(true); throw new Error('Giao dịch trả về không thuộc phiên bản đang xem. Hãy tải lại hợp đồng và trạng thái blockchain.');
      }
      anchor.accept(batch); setConfirmOpen(false); setUncertain(false);
    } catch (cause) {
      if (!controller.signal.aborted) { setDialogError(blockchainError(cause, true)); if (uncertainAnchorError(cause)) setUncertain(true); anchor.refresh(); }
    } finally { if (active.current === controller && !controller.signal.aborted) { lock.current = false; setBusy(''); } }
  };
  const canRecover = anchor.anchor?.status === 'CONFIRMED' && anchor.anchor.isCurrentDeployment === true && result?.blockchainStatus === 'TRANSACTION_NOT_FOUND' && result.anchorBatchId === anchor.anchor.id;
  const recover = async () => {
    const controller = controllerForAction(); if (!controller || !canRecover || !anchor.anchor) return;
    lock.current = true; setBusy('recover'); setDialogError('');
    try {
      const batch = await releaseMissingAnchor(anchor.anchor.id, controller.signal);
      if (controller.signal.aborted) return;
      anchor.accept(batch); setResult(undefined); setUncertain(false); setRecoverOpen(false);
    } catch (cause) { if (!controller.signal.aborted) { setDialogError(blockchainError(cause)); anchor.refresh(); } }
    finally { if (active.current === controller && !controller.signal.aborted) { lock.current = false; setBusy(''); } }
  };
  const refresh = () => { if (!lock.current && !anchor.loading) { manualCheck.current = true; setError(''); anchor.refresh(); } };
  return <View className="gap-4">
    <Card className="gap-3">
      <Text className="text-sm font-bold text-slate-900">Xác thực và blockchain</Text>
      <Text className="text-xs text-slate-500">Ghi nhận {label} bằng SHA-256 đã lưu hoặc kiểm tra tính toàn vẹn với dữ liệu blockchain.</Text>
      {anchor.loading ? <ActivityIndicator color="#0052cc" /> : null}
      {anchor.error ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{anchor.error}</Text> : !anchor.loading && !anchor.anchor ? <Text className="text-xs text-slate-500">Tài liệu chưa có bản ghi blockchain.</Text> : null}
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
    {canRecover ? <SecondaryButton label="Kiểm tra và mở lại quyền ghi nhận" disabled={Boolean(busy) || anchor.loading} onPress={() => { if (!lock.current) { setDialogError(''); setRecoverOpen(true); } }} /> : null}
    {recoverOpen ? <SigningConfirmation title="Kiểm tra giao dịch bị mất?" error={dialogError} busy={busy === 'recover'} disabled={!canRecover || anchor.loading} onClose={() => { if (!lock.current) setRecoverOpen(false); }} onConfirm={() => void recover()}>
      <Text className="text-xs text-slate-600">Máy chủ sẽ kiểm tra lại giao dịch trên blockchain. Chỉ khi giao dịch không còn tồn tại, bản ghi cũ mới được chuyển sang thất bại và giữ nguyên bằng chứng lịch sử.</Text>
      <Text className="text-xs text-amber-700">Thao tác này không gửi giao dịch mới. Sau đó bạn có thể chọn ghi nhận blockchain để tạo bằng chứng mới với thời điểm mới.</Text>
    </SigningConfirmation> : null}
    {confirmOpen ? <SigningConfirmation title={'Ghi nhận ' + label + ' trên blockchain?'} error={dialogError} busy={busy === 'anchor'} disabled={Boolean(disabledReason) || anchor.loading || Boolean(anchor.error)} onClose={() => { if (!lock.current) setConfirmOpen(false); }} onConfirm={() => void submitAnchor()}>
      <Text className="text-xs text-slate-600">Hệ thống dùng SHA-256 đã lưu để tạo Merkle root và gửi giao dịch. Nội dung tài liệu không được đưa trực tiếp lên blockchain.</Text><Text selectable className="font-mono text-[11px] text-slate-500">{fileHash}</Text><Text className="text-xs text-amber-700">Giao dịch không nên gửi lặp lại. Nếu hết thời gian chờ, hãy kiểm tra trạng thái và xác minh trước khi thử lại.</Text>
    </SigningConfirmation> : null}
  </View>;
}
function Value({ label, value }: { label: string; value?: string | number | null }) {
  return <View className="gap-1"><Text className="text-[11px] text-slate-500">{label}</Text><Text selectable className="font-mono text-xs text-slate-700">{value ?? 'Chưa ghi nhận'}</Text></View>;
}
function AnchorResult({ result }: { result: DocumentAnchor }) {
  const labels = { PENDING: 'Đang chuẩn bị', SUBMITTED: 'Đã gửi giao dịch', CONFIRMED: 'Đã xác nhận', FAILED: 'Không thành công' };
  const strategies = { INDIVIDUAL: 'Ghi nhận riêng lẻ', FIXED_BATCH: 'Lô cố định', ADAPTIVE_BATCH: 'Lô thích ứng' };
  return <Card className="gap-3"><Text className="text-sm font-bold text-slate-900">Kết quả ghi nhận blockchain</Text><Text className={result.status === 'CONFIRMED' ? 'text-xs font-semibold text-emerald-700' : result.status === 'FAILED' ? 'text-xs font-semibold text-rose-600' : 'text-xs font-semibold text-brand'}>{labels[result.status]}</Text>
    {result.isCurrentDeployment === false ? <Text className="text-xs text-amber-700">Bản ghi lịch sử thuộc deployment khác. Bạn có thể ghi nhận tài liệu trên blockchain hiện tại.</Text> : null}
    <Value label="Chiến lược" value={strategies[result.strategy]} /><Value label="Số block" value={result.blockNumber} /><Value label="Gas đã dùng" value={result.gasUsed} /><Value label="Mạng / Chain ID" value={result.networkKey && result.chainId ? result.networkKey + ' / ' + result.chainId : null} /><Value label="Confirmations" value={result.observedConfirmations + '/' + result.requiredConfirmations} /><Value label="Thời điểm xác nhận" value={result.confirmedAt ? new Date(result.confirmedAt).toLocaleString('vi-VN') : null} />
    <Value label="Merkle root" value={result.merkleRoot} /><Value label="Transaction hash" value={result.txHash} />{result.finalArtifactId ? <Value label="ID PDF bằng chứng ký cuối" value={result.finalArtifactId} /> : null}<Value label="Contract registry" value={result.contractAddress} />
    {result.errorMessage ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{result.failureCode ? result.failureCode + ': ' : ''}{result.errorMessage}</Text> : null}
  </Card>;
}
function Check({ label, value, nullLabel = 'Chưa đối chiếu' }: { label: string; value: boolean | null; nullLabel?: string }) {
  return <View className="flex-row items-start justify-between gap-3"><Text className="flex-1 text-xs text-slate-600">{label}</Text><Text className={`text-xs font-semibold ${value === true ? 'text-emerald-700' : value === false ? 'text-rose-600' : 'text-slate-500'}`}>{value === true ? 'Đạt' : value === false ? 'Không đạt' : nullLabel}</Text></View>;
}
export function VerificationResult({ result }: { result: import('@/lib/blockchain/utils').Verification }) {
  const uploaded = result.uploadedFileHash !== null;
  const finalArtifact = 'finalArtifactId' in result || ('targetType' in result && result.targetType === 'FINAL_ARTIFACT');
  const documentLabel = finalArtifact ? 'PDF ký cuối' : 'tài liệu gốc';
  const signatureCheck = 'pdfSignaturesValid' in result.checks ? result.checks.pdfSignaturesValid : undefined;
  const report = 'pdfSignatures' in result ? result.pdfSignatures : null;
  return <Card className="gap-3"><Text className="text-sm font-bold text-slate-900">{uploaded ? 'Kết quả đối chiếu file và blockchain' : 'Kết quả xác minh bản ghi gốc'}</Text><Text className={`text-xs font-semibold ${result.verified ? 'text-emerald-700' : 'text-rose-600'}`}>{verificationLabel(result)}</Text>
    <Text className={result.blockchainStatus === 'VERIFIED' ? 'text-xs text-emerald-700' : 'text-xs text-amber-700'}>{blockchainStatusLabel(result.blockchainStatus)}</Text>
    <Value label="Chain ID của bản ghi" value={result.chainId} /><Value label="Chain ID đang cấu hình" value={result.configuredChainId} /><Value label="Contract registry" value={result.contractAddress} />
    <Text className="text-xs font-semibold text-slate-800">File bạn tải lên</Text><Text className="text-xs text-slate-500">{uploaded ? 'Các mục này đánh giá file vừa chọn.' : 'Chưa có file nào được tải lên. Kết quả bản ghi gốc chưa xác nhận bản tài liệu bạn đang giữ.'}</Text>
    <Check label={"File tải lên khớp " + documentLabel} value={uploadedFileMatches(result)} />{uploaded ? <Check label="File tải lên khớp Merkle proof" value={result.checks.merkleProofValid} /> : null}
    {uploaded && signatureCheck !== undefined ? <Check label="Mọi chữ ký số hợp lệ, không sửa sau chữ ký cuối" value={signatureCheck} nullLabel={report?.trustAnchorAvailable === false && report.signatureCount > 0 ? 'Chưa xác nhận chứng thư' : 'Không có chữ ký số'} /> : null}
    {uploaded && report ? <PdfSignatureResults report={report} /> : null}
    {uploaded && finalArtifact ? <RootCertificateHelp /> : null}
    <Text className="text-xs font-semibold text-slate-800">Bản ghi gốc và blockchain</Text><Text className="text-xs text-slate-500">Các mục Đạt ở đây xác nhận hash đã lưu và giao dịch; chúng không có nghĩa file tải lên đã khớp.</Text>
    <Check label={"Hash " + documentLabel + " khớp anchor"} value={result.checks.fileHashMatchesAnchor} />{!uploaded ? <Check label="Merkle proof của bản ghi gốc hợp lệ" value={result.checks.merkleProofValid} /> : null}<Check label="Giao dịch đã xác nhận" value={result.checks.transactionConfirmed} /><Check label="Merkle root trên chain khớp" value={result.checks.onChainRootMatches} />
    <Value label={"SHA-256 " + documentLabel + " đã lưu"} value={result.fileHash} />{uploaded ? <Value label="SHA-256 file tải lên" value={result.uploadedFileHash} /> : null}<Value label="Merkle root" value={result.merkleRoot} /><Value label="Transaction hash" value={result.txHash} /><Value label="Batch trên chain" value={result.chainBatchId} /><Value label="Thời điểm trên chain" value={chainTimestamp(result.chainTimestamp)} /><Value label="Địa chỉ thực thi" value={result.executor} />
  </Card>;
}
