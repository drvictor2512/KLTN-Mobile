import { AiChatButton } from '@/components/ai-chat/chat-button';
import { ReminderPanel } from '@/components/notifications/reminder-panel';
import { DocumentLifecyclePanel } from '@/components/contracts/document-lifecycle-panel';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { router, useLocalSearchParams, type Href } from 'expo-router';
import { Pencil, Trash2 } from 'lucide-react-native';
import { BackBar } from '@/components/contracthub/headers';
import { Card, PrimaryButton, Screen, SecondaryButton, StatusBadge } from '@/components/contracthub/ui';
import { ContractApiState } from '@/components/contracthub/contract-api-state';
import { DeleteAppendixDialog } from '@/components/appendices/delete-appendix-dialog';
import { AppendixSigners } from '@/components/appendices/appendix-signers';
import { AppendixBlockchain } from '@/components/contracts/contract-version-blockchain';
import { FinalArtifactCard } from '@/components/contracts/final-artifact-card';
import { PublicVerificationPanel } from '@/components/qr/public-verification-panel';
import { getAppendix } from '@/lib/appendices/api';
import { appendixChangesDisabledReason, appendixDate, appendixError, canChangeAppendix } from '@/lib/appendices/utils';
import { useAppendixResource } from '@/lib/appendices/use-appendix-resource';
import { getContract, openDocument } from '@/lib/contracts/api';
import { navigate } from '@/lib/navigate';

export default function AppendixDetailScreen() {
  const { id, appendixId } = useLocalSearchParams<{ id: string; appendixId: string }>();
  const resource = useAppendixResource(useCallback(async (signal: AbortSignal) => {
    const [contract, appendix] = await Promise.all([getContract(id), getAppendix(appendixId, signal)]);
    if (appendix.contractId !== contract.id) throw new Error('Phụ lục không thuộc hợp đồng này.');
    return { contract, appendix };
  }, [id, appendixId]));
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  if (!resource.data) return <ContractApiState error={resource.error} retry={resource.retry} />;
  const { contract, appendix } = resource.data;
  const canChange = canChangeAppendix(contract.status, appendix.status, contract.archivedAt, appendix.archivedAt);
  const disabledReason = (appendix.archivedAt ? 'Hồ sơ đang lưu trữ. Hãy khôi phục trước khi thay đổi.' : undefined) ?? appendixChangesDisabledReason(contract.status, contract.archivedAt) ?? (appendix.status !== 'DRAFT' ? 'Phụ lục đã rời trạng thái bản nháp và không thể thay đổi.' : undefined);
  const openFile = async () => { try { await openDocument(appendix.fileUrl); } catch (cause) { if (mounted.current) setError(appendixError(cause)); } };
  return <Screen header={<View className="border-b border-slate-200 bg-white px-4 pb-3 pt-2"><BackBar label="Phụ lục hợp đồng" fallback={'/contracts/' + id + '/appendix'} /><Text className="mt-3 text-xl font-bold text-slate-900">{appendix.title}</Text><Text className="mt-1 text-xs text-slate-500">{contract.code} · {contract.title}</Text></View>} contentClassName="gap-4 px-4 py-4">
    {error ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{error}</Text> : null}
    <Card className="gap-3"><View className="flex-row items-center justify-between"><Text className="font-mono text-sm font-semibold text-brand">{appendix.code}</Text><StatusBadge status={appendix.status} /></View>
      <Text className="text-xs text-slate-600">Ngày hiệu lực: {appendixDate(appendix.effectiveDate)}</Text>
      <Text className="text-xs text-slate-600">Tạo lúc: {new Date(appendix.createdAt).toLocaleString('vi-VN')}</Text><Text className="text-xs text-slate-600">Cập nhật: {new Date(appendix.updatedAt).toLocaleString('vi-VN')}</Text>
      <Text className="text-xs font-semibold text-slate-700">SHA-256 tài liệu</Text><Text selectable className="font-mono text-[11px] text-slate-500">{appendix.fileHash}</Text>
      <SecondaryButton label="Mở tài liệu phụ lục" onPress={() => void openFile()} />
      {canChange ? <><PrimaryButton label="Chỉnh sửa phụ lục" icon={Pencil} onPress={() => navigate('/contracts/' + id + '/appendices/' + appendix.id + '/edit')} /><SecondaryButton label="Xoá phụ lục" icon={Trash2} onPress={() => setDeleting(true)} /></> : <Text className="text-xs text-amber-700">{disabledReason}</Text>}
    </Card>
    <AiChatButton documentRef={{ contractId: contract.id, documentType: 'APPENDIX', documentId: appendix.id }} documentLabel={'phụ lục ' + appendix.code} />
    <DocumentLifecyclePanel document={appendix} kind="appendix" />
    <AppendixSigners key={appendix.id} contract={contract} appendix={appendix} onStarted={resource.retry} />
    <ReminderPanel key={'reminders-' + appendix.id} kind="appendix" documentId={appendix.id} />
    {appendix.finalizationStatus !== 'NOT_STARTED' ? <FinalArtifactCard key={'final-' + appendix.id} targetType="appendix" documentId={appendix.id} documentLabel={'phụ lục ' + appendix.code} finalizationStatus={appendix.finalizationStatus} finalizationAttempts={appendix.finalizationAttempts} finalizationError={appendix.finalizationError} onGenerationSettled={resource.retry} /> : null}
    {appendix.status !== 'DRAFT' ? <AppendixBlockchain key={'chain-' + appendix.id} appendix={appendix} /> : null}
    {appendix.status !== 'DRAFT' ? <PublicVerificationPanel key={'qr-' + appendix.id} type="APPENDIX" documentId={appendix.id} documentLabel={'phụ lục ' + appendix.code} /> : null}
    {deleting ? <DeleteAppendixDialog appendix={appendix} contractStatus={contract.status} onClose={() => setDeleting(false)} onDeleted={() => { setDeleting(false); router.dismissTo(('/contracts/' + id + '/appendix') as Href); }} /> : null}
  </Screen>;
}
