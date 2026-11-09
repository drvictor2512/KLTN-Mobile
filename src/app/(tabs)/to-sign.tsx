import { AiChatButton } from '@/components/ai-chat/chat-button';
import { getSigningDocumentChatRef } from '@/lib/ai-chat/signing-document-ref';
import { DeclineSigningButton } from '@/components/contracts/lifecycle-action';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Image, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useRef } from 'react';
import { FileCheck, FileText, Info, PenLine, RefreshCw, ShieldCheck } from 'lucide-react-native';
import Toast from 'react-native-toast-message';

import { MainHeader } from '@/components/contracthub/headers';
import { Card, EmptyState, PrimaryButton, Screen, SecondaryButton } from '@/components/contracthub/ui';
import { RegisteredSignDialog } from '@/components/signing/registered-sign-dialog';
import { SigningDocumentViewer } from '@/components/signing/document-viewer';
import { listMyAssignments, getMySummary, declineAsRegistered } from '@/lib/signing/api';
import { canSignAsRegistered, prioritizeAssignments, signerLabel, signingError } from '@/lib/signing/utils';
import { useSigningResource } from '@/lib/signing/use-signing-resource';
import type { SigningAssignment } from '@/lib/signing/types';
import { navigate } from '@/lib/navigate';

const metrics = [
  { label: 'Tổng', unit: 'lượt ký', icon: FileText, key: 'total' },
  { label: 'Chờ ký', unit: 'đang chờ', icon: PenLine, key: 'pending' },
  { label: 'Đã ký', unit: 'hoàn tất', icon: FileCheck, key: 'signed' },
] as const;

function SignedDocument({ signer }: { signer: SigningAssignment }) {
  const [open, setOpen] = useState(false);
  const [, setReady] = useState(false);
  return <View className="gap-3">
    <SecondaryButton label={open ? 'Ẩn tài liệu' : 'Xem tài liệu'} onPress={() => setOpen(value => !value)} />
    {open ? <SigningDocumentViewer signerId={signer.id} onReadyChange={setReady} /> : null}
    {signer.signatureImageUrl ? <Image source={{ uri: signer.signatureImageUrl }} resizeMode="contain" style={{ height: 100, width: '100%' }} /> : null}
  </View>;
}
export default function ToSignScreen() {
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<SigningAssignment>();
  const [opening, setOpening] = useState(false);
  const [declining, setDeclining] = useState(false);
  const openLock = useRef(false);
  const focused = useRef(false);
  useFocusEffect(useCallback(() => {
    focused.current = true;
    setSelected(undefined);
    setOpening(false); setDeclining(false);
    return () => { focused.current = false; };
  }, []));
  const resource = useSigningResource(useCallback(async (signal: AbortSignal) => {
    const [list, summary] = await Promise.allSettled([listMyAssignments({ page, limit: 10 }, signal), getMySummary(signal)]);
    if (list.status === 'rejected') throw list.reason;
    return { list: list.value, summary: summary.status === 'fulfilled' ? summary.value : undefined,
      summaryError: summary.status === 'rejected' ? signingError(summary.reason) : '' };
  }, [page]));
  const data = resource.data;
  const openSigning = async (assignment: SigningAssignment) => {
    if (openLock.current || declining) return;
    openLock.current = true; setOpening(true); setSelected(undefined);
    try {
      // Re-read the assignment before opening the document: a previously signed
      // contract must never supply the signer ID for a newly opened appendix.
      const latest = await resource.refresh();
      if (!focused.current || !latest) return;
      const current = latest.list.data.find(item => item.id === assignment.id &&
        item.contractId === assignment.contractId && item.appendixId === assignment.appendixId);
      if (!current || !canSignAsRegistered(current)) {
        Toast.show({ type: 'info', text1: current?.canSignReason ?? 'Lượt ký đã thay đổi. Danh sách đã được cập nhật.' });
        return;
      }
      setSelected(current);
    } finally {
      openLock.current = false;
      if (focused.current) setOpening(false);
    }
  };
  useEffect(() => {
    if (data && page > Math.max(1, data.list.totalPages)) setPage(Math.max(1, data.list.totalPages));
  }, [data, page]);
  return <Screen header={<MainHeader variant="to-sign" />} contentClassName="px-4 pt-4 pb-6 gap-4">
    <View>
      <Text className="text-xl font-bold tracking-tight text-slate-900">Tài liệu cần ký</Text>
      <Text className="mt-1 text-xs leading-relaxed text-slate-500">Xem các lượt ký được giao cho bạn và ưu tiên xử lý những tài liệu đang chờ xác nhận.</Text>
    </View>
    <View className="flex-row items-start gap-2.5 rounded-xl border border-[#d2e5f8] bg-[#edf5fd] p-3.5">
      <Info size={16} color="#1976d2" />
      <View className="flex-1 gap-1"><Text className="text-xs font-semibold text-slate-900">Thông tin hiển thị</Text>
        <Text className="text-[11.5px] leading-snug text-slate-600">Mỗi lượt ký hiển thị mã, tên, phiên bản và hash của tài liệu đã được đóng băng. Hãy đối chiếu trước khi ký.</Text>
      </View>
    </View>
    <View className="flex-row gap-2">
      {metrics.map(({ label, unit, icon: Icon, key }) => <View key={key} className="min-h-[92px] flex-1 justify-between rounded-xl border border-slate-200/90 bg-white p-3 shadow-sm">
        <View className="flex-row items-start justify-between"><Text className="text-[11px] font-medium text-slate-600">{label}</Text>
          <View className="h-6 w-6 items-center justify-center rounded-full bg-blue-50"><Icon size={14} color="#2563eb" /></View>
        </View>
        <View><Text className="text-xl font-bold text-slate-900">{data?.summary?.[key] ?? (key === 'total' ? data?.list.total ?? '—' : '—')}</Text>
          <Text className="text-[9.5px] font-medium text-slate-400">{unit}</Text>
        </View>
      </View>)}
    </View>
    <SecondaryButton label="Làm mới danh sách" icon={RefreshCw} onPress={resource.retry} />
    {resource.loading && !data ? <ActivityIndicator color="#0052cc" /> : resource.error && !data ? <Card className="gap-3">
      <Text className="text-xs text-rose-600">{resource.error}</Text><SecondaryButton label="Thử lại" onPress={resource.retry} />
    </Card> : <>
      {resource.error ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{resource.error}</Text> : null}
      {data?.summaryError ? <Text className="text-xs text-rose-600">{data.summaryError}</Text> : null}
      {!data?.list.data.length ? <EmptyState icon={FileCheck} title="Không có tài liệu cần ký" description="Hiện chưa có lượt ký nào được giao cho tài khoản của bạn." /> : prioritizeAssignments(data.list.data).map(signer => <Card key={signer.id} className="gap-3">
        <Text className="text-[11px] font-semibold text-brand">{signer.document?.code ?? 'Tài liệu'}</Text>
        <Text className="text-sm font-bold text-slate-900">{signer.document?.title ?? 'Tài liệu chưa sẵn sàng'}</Text>
        <Text className="text-xs text-slate-600">{signerLabel(signer)} · {signer.signerRole ?? signer.fullName}</Text>
        {signer.document ? <View className="gap-1 rounded-lg bg-slate-50 p-3">
          <Text className="text-[11px] text-slate-500">{signer.document.type === 'CONTRACT' ? 'Phiên bản ' + (signer.document.versionNumber ?? '—') : 'Phụ lục · Hợp đồng ' + signer.document.contractCode}</Text>
          <Text selectable className="font-mono text-[11px] text-slate-600">{signer.document.fileHash}</Text>
        </View> : null}
        {canSignAsRegistered(signer) ? <PrimaryButton label={signer.appendixId ? 'Ký phụ lục' : 'Ký hợp đồng'} icon={PenLine} disabled={opening || declining || resource.loading} onPress={() => void openSigning(signer)} /> : <Text className="text-xs text-slate-500">{signer.canSignReason ?? (signer.assignmentState === 'CONFIGURED' ? 'Tài liệu chưa được mở để ký.' : '')}</Text>}
        {canSignAsRegistered(signer) ? <DeclineSigningButton documentLabel={signer.document?.code ?? 'tài liệu'} disabled={opening || declining} onBusyChange={setDeclining} onDecline={async reason => {
          try {
            const result = await declineAsRegistered(signer.id, reason);
            if (result.id !== signer.id || result.status !== 'DECLINED') throw new Error('Trạng thái lượt ký vừa thay đổi. Hãy tải lại danh sách.');
            if (!focused.current) return;
            setSelected(undefined); Toast.show({ type: 'success', text1: 'Đã từ chối ký. Yêu cầu ký đã kết thúc.' });
            await resource.refresh();
          } finally { if (focused.current) setDeclining(false); }
        }} /> : null}
        {signer.closureReason || signer.declineReason ? <Text className="text-xs text-slate-600">Lý do kết thúc: {signer.closureReason ?? signer.declineReason}</Text> : null}
        {signer.signedAt ? <Text className="text-[11px] text-slate-500">Đã ký lúc {new Date(signer.signedAt).toLocaleString('vi-VN')}</Text> : null}
        <AiChatButton documentRef={getSigningDocumentChatRef(signer.document)} documentLabel={signer.document?.code ?? 'tài liệu được giao ký'} />
        {signer.canViewDocument && signer.document ? <SignedDocument signer={signer} /> : null}
        {signer.status === 'SIGNED' && signer.document ? <SecondaryButton label="Xác thực tài liệu" icon={ShieldCheck} onPress={() => navigate('/verify')} /> : null}
      </Card>)}
      {data && data.list.totalPages > 1 ? <View className="flex-row items-center justify-between gap-2">
        <PrimaryButton label="Trang trước" disabled={page <= 1} onPress={() => setPage(page - 1)} />
        <Text className="text-xs text-slate-500">{data.list.page}/{data.list.totalPages}</Text>
        <PrimaryButton label="Trang sau" disabled={page >= data.list.totalPages} onPress={() => setPage(page + 1)} />
      </View> : null}
    </>}
    {selected ? <RegisteredSignDialog key={selected.id} signer={selected} onClose={() => setSelected(undefined)}
      onSigned={() => { setSelected(undefined); Toast.show({ type: 'success', text1: 'Đã ký tài liệu thành công.' }); resource.retry(); }} /> : null}
  </Screen>;
}

