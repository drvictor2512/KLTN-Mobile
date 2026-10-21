import { ReminderPanel } from '@/components/notifications/reminder-panel';
import { DocumentLifecyclePanel } from '@/components/contracts/document-lifecycle-panel';
import { signingDeadlineReason } from '@/lib/document-lifecycle/utils';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Check, ChevronLeft, Info, Send, Trash2, UserPlus } from 'lucide-react-native';
import Toast from 'react-native-toast-message';

import { ContractTabs } from '@/components/contracthub/headers';
import { Card, Field, PrimaryButton, Screen, SecondaryButton, SelectField, StatusBadge } from '@/components/contracthub/ui';
import { ContractApiState } from '@/components/contracthub/contract-api-state';
import { InvitationDialog } from '@/components/signing/invitation-dialog';
import { SigningConfirmation } from '@/components/signing/confirmation-dialog';
import { useAuth } from '@/lib/auth/auth-context';
import { getContract, listContractVersions } from '@/lib/contracts/api';
import { createContractSigner, renewSignerInvitation, listContractSigners, removeSigner, startContractSigning } from '@/lib/signing/api';
import { useSigningResource } from '@/lib/signing/use-signing-resource';
import { signerLabel, signerSchema, signingError, canRenewSignerInvitation } from '@/lib/signing/utils';
import type { Invitation, Signer } from '@/lib/signing/types';
import { goBack, navigate } from '@/lib/navigate';
import { ensureContractPartnerSigner, findPartnerSigner, partnerSignerPayload } from '@/lib/signing/partner-signer';

export default function ContractSignersScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const resource = useSigningResource(useCallback(async (signal: AbortSignal) => {
    const [contract, versions, signers] = await Promise.all([getContract(id), listContractVersions(id), listContractSigners(id, signal)]);
    return { contract, versions, signers };
  }, [id]));
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [error, setError] = useState('');
  const [dialogError, setDialogError] = useState('');
  const [busy, setBusy] = useState(false);
  const [startOpen, setStartOpen] = useState(false);
  const [removeTarget, setRemoveTarget] = useState<Signer>();
  const [renewTarget, setRenewTarget] = useState<Signer>();
  const [visibleInvitation, setVisibleInvitation] = useState<{ signerName: string; invitation: Invitation }>();
  const [versionId, setVersionId] = useState('');
  const submitting = useRef(false);
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const add = async (source: 'manual' | 'self' | 'partner' = 'manual') => {
    if (submitting.current || resource.loading || resource.data?.contract.status !== 'DRAFT' || (source === 'self' && !user)) return;
    const partner = resource.data.contract.partner;
    if (source === 'partner' && !partner) return;
    const parsed = signerSchema.safeParse(source === 'self' && user ? { fullName: user.fullName, email: user.email, signerRole: 'Người tạo tài liệu' }
      : source === 'partner' && partner ? { fullName: partner.name, email: partner.email ?? '', signerRole: 'Đối tác' }
      : { fullName: name, email, signerRole: role });
    if (!parsed.success) { setError(parsed.error.issues.map(issue => issue.message).join(' ')); return; }
    submitting.current = true; setBusy(true); setError('');
    try {
      const result = source === 'partner' && partner ? await ensureContractPartnerSigner(id, partner) : await createContractSigner(id, parsed.data);
      if (!mounted.current) return;
      resource.updateData(previous => previous?.contract.id === id ? {
        ...previous, signers: [...previous.signers.filter(signer => signer.id !== result.signer.id), result.signer],
      } : previous);
      if (result.invitationToken && result.invitationExpiresAt) setVisibleInvitation({ signerName: result.signer.fullName, invitation: { invitationToken: result.invitationToken, invitationExpiresAt: result.invitationExpiresAt, invitationDeliveryStatus: result.signer.invitationDeliveryStatus } });
      if (source === 'manual') { setName(''); setEmail(''); setRole(''); }
      await resource.refresh();
      if (mounted.current) Toast.show({ type: 'success', text1: 'Đã thêm người ký.' });
    } catch (cause) {
      if (mounted.current) { setError(signingError(cause)); resource.retry(); }
    } finally { submitting.current = false; if (mounted.current) setBusy(false); }
  };
  const confirm = async () => {
    if (submitting.current || resource.loading || !resource.data) return;
    if (renewTarget) {
      if (!canRenewSignerInvitation(renewTarget, resource.data.contract)) { setDialogError('Yêu cầu ký đã kết thúc hoặc không còn cho phép gửi lời mời.'); return; }
      if (renewTarget.userId || renewTarget.status === 'SIGNED' || renewTarget.invitationDeliveryStatus === 'NOT_SENT') return;
      submitting.current = true; setBusy(true); setDialogError('');
      try {
        const invitation = await renewSignerInvitation(renewTarget.id);
        if (!mounted.current) return;
        setVisibleInvitation({ signerName: renewTarget.fullName, invitation }); setRenewTarget(undefined); await resource.refresh();
      } catch (cause) { if (mounted.current) setDialogError(signingError(cause)); }
      finally { submitting.current = false; if (mounted.current) setBusy(false); }
      return;
    }
    if (resource.data.contract.status !== 'DRAFT' || resource.data.contract.archivedAt) return;
    if (!removeTarget && signingDeadlineReason(resource.data.contract.expiryDate)) { setDialogError(signingDeadlineReason(resource.data.contract.expiryDate)!); return; }
    if (!removeTarget && (!versionId || !resource.data.versions.some(version => version.id === versionId))) {
      setDialogError('Vui lòng chọn phiên bản hợp đồng sẽ được ký.'); return;
    }
    if (!removeTarget && !resource.data.signers.length) {
      setDialogError('Cần ít nhất một người ký trước khi mở ký.'); return;
    }
    submitting.current = true; setBusy(true); setDialogError('');
    try {
      if (removeTarget) {
        await removeSigner(removeTarget.id);
        if (mounted.current) resource.updateData(previous => previous ? { ...previous, signers: previous.signers.filter(signer => signer.id !== removeTarget.id) } : previous);
      }
      else await startContractSigning(id, versionId);
      if (!mounted.current) return;
      Toast.show({ type: 'success', text1: removeTarget ? 'Đã xoá người ký.' : 'Đã mở hợp đồng để ký.' });
      setRemoveTarget(undefined); setStartOpen(false); setVersionId(''); await resource.refresh();
    } catch (cause) { if (mounted.current) setDialogError(signingError(cause)); }
    finally { submitting.current = false; if (mounted.current) setBusy(false); }
  };
  if (!resource.data) return <ContractApiState error={resource.error} retry={resource.retry} />;
  const { contract, versions, signers } = resource.data;
  const canManage = contract.status === 'DRAFT' && !contract.archivedAt;
  const mySigner = signers.find(signer => signer.userId === user?.id);
  const blockedReason = signingDeadlineReason(contract.expiryDate) ?? (!versions.length ? 'Cần tạo ít nhất một phiên bản hợp đồng trước khi bắt đầu.'
    : !signers.length ? 'Cần thêm ít nhất một người ký trước khi bắt đầu.'
    : '');
  const selectedVersion = versions.find(version => version.id === versionId);
  const versionOptions = ['Chọn một phiên bản', ...versions.map(version => 'Phiên bản ' + version.versionNumber + ' · ' + new Date(version.createdAt).toLocaleDateString('vi-VN'))];
  const closeDialog = () => { if (!submitting.current) { setRemoveTarget(undefined); setRenewTarget(undefined); setStartOpen(false); setVersionId(''); setDialogError(''); } };
  return <Screen header={<View>
    <View className="border-b border-slate-200 bg-white px-4 pb-3 pt-2">
      <Pressable onPress={() => goBack('/contracts')} className="mb-1.5 flex-row items-center"><ChevronLeft size={16} color="#94a3b8" /><Text className="ml-1 text-xs font-medium text-slate-500">Danh sách hợp đồng</Text></Pressable>
      <View className="flex-row items-center justify-between"><View className="flex-1 pr-2">
        <Text className="text-lg font-bold text-slate-900">Người ký hợp đồng</Text><Text className="mt-0.5 text-xs text-slate-500">{contract.code} · {contract.title}</Text>
      </View><StatusBadge status={contract.status} /></View>
    </View><ContractTabs active="signers" contractId={id} variant="soft" />
  </View>} contentClassName="px-4 py-4 gap-4 pb-8">
    <DocumentLifecyclePanel document={contract} kind="contract" />
    <ReminderPanel key={contract.id} kind="contract" documentId={contract.id} />
    {resource.error ? <><Text accessibilityRole="alert" className="text-xs text-rose-600">{resource.error}</Text><SecondaryButton label="Tải lại người ký" onPress={resource.retry} /></> : null}
    {error ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{error}</Text> : null}
    <Card className="gap-3">
      <Text className="text-sm font-semibold text-slate-900">Danh sách người ký</Text>
      <Text className="text-[11px] text-slate-500">{signers.length} người ký · {signers.filter(signer => signer.status === 'SIGNED').length} đã ký</Text>
      {canManage && contract.partner && !findPartnerSigner(signers, contract.partner) ? <View className="gap-2 rounded-lg bg-blue-50 p-3">
        <Text className="text-xs text-slate-600">{partnerSignerPayload(contract.partner).success ? `Đối tác ${contract.partner.name} chưa có trong danh sách người ký.` : 'Đối tác chưa có tên/email hợp lệ để thêm vào người ký. Hãy bổ sung thông tin đối tác hoặc thêm người ký thủ công.'}</Text>
        {partnerSignerPayload(contract.partner).success ? <PrimaryButton label="Thêm đối tác vào người ký" icon={UserPlus} disabled={busy || resource.loading} onPress={() => void add('partner')} /> : null}
      </View> : null}
      {signers.length ? signers.map(signer => <View key={signer.id} className="gap-1 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2">
        <View className="flex-row items-center justify-between">
          <Text className="flex-1 text-xs font-semibold text-slate-800">{signer.fullName}</Text>
          {canManage && signer.status === 'PENDING' ? <Pressable accessibilityLabel={'Xoá ' + signer.fullName} disabled={busy} onPress={() => { setDialogError(''); setRemoveTarget(signer); }} className="p-2"><Trash2 size={15} color="#e11d48" /></Pressable> : null}
        </View>
        <Text className="text-[11px] text-slate-500">{signer.email}</Text>
        {signer.declineReason ? <Text className="text-xs text-rose-600">Lý do từ chối: {signer.declineReason}</Text> : null}
        <Text className="text-[11px] text-slate-500">{signer.signerRole ?? 'Chưa chỉ định vai trò'} · {signerLabel(signer, canManage)}</Text>
        {!signer.userId ? <>
          <Text className="text-[11px] text-amber-600">Khách · {signer.invitationDeliveryStatus === 'FAILED' ? 'Gửi lời mời thất bại' : signer.invitationDeliveryStatus === 'SENT' ? 'Đã gửi lời mời' : signer.invitationDeliveryStatus === 'NOT_SENT' ? 'Sẽ gửi khi bắt đầu ký' : 'Đang gửi lời mời'}</Text>
          {signer.invitationExpiresAt ? <Text className="text-[11px] text-slate-500">Hết hạn: {new Date(signer.invitationExpiresAt).toLocaleString('vi-VN')}</Text> : null}
          {canRenewSignerInvitation(signer, contract) ? <SecondaryButton label="Tạo lại lời mời" onPress={() => { if (!submitting.current) { setDialogError(''); setRenewTarget(signer); } }} /> : null}
        </> : <Text className="text-[11px] text-slate-500">Tài khoản</Text>}
        {signer.signedAt ? <Text className="text-[11px] text-slate-500">Đã ký lúc {new Date(signer.signedAt).toLocaleString('vi-VN')}</Text> : null}
      </View>) : <Text className="text-xs text-slate-500">Chưa có người ký.</Text>}
      {canManage ? <><PrimaryButton label="Bắt đầu ký" icon={Send} disabled={busy || resource.loading || Boolean(blockedReason)} onPress={() => { setDialogError(''); setStartOpen(true); }} />
        {blockedReason ? <Text className="text-[11px] text-amber-600">{blockedReason}</Text> : null}</> : <Text className="text-xs text-slate-500">Danh sách người ký được giữ nguyên sau khi hợp đồng rời trạng thái bản nháp.</Text>}
      {contract.signingVersionId ? <SecondaryButton label="Xem phiên bản ký cố định" onPress={() => navigate('/contracts/' + id + '/versions/' + contract.signingVersionId)} /> : null}
    </Card>
    <View className="gap-3 rounded-xl border border-blue-200 bg-blue-50/70 p-3.5">
      <View className="flex-row items-start gap-2.5"><Info size={16} color="#2563eb" /><View className="flex-1 gap-2">
        <Text className="text-xs font-semibold text-slate-900">Người tạo và người ký là hai vai trò riêng</Text>
        <Text className="text-[11px] leading-relaxed text-slate-600">Người tạo tài liệu không tự động trở thành người ký. Nếu bạn cần ký, hãy thêm chính mình trước khi mở quy trình ký.</Text>
      </View></View>
      {canManage && !mySigner ? <PrimaryButton label="Tôi cũng là người ký" icon={UserPlus} disabled={busy || resource.loading || !user} onPress={() => void add('self')} /> : mySigner && !canManage ? <SecondaryButton label="Mở lượt ký của tôi" onPress={() => navigate('/to-sign')} /> : mySigner ? <Text className="text-xs text-slate-600">Bạn đã có trong danh sách người ký.</Text> : null}
    </View>
    {canManage ? <>
      <View className="gap-2.5">
        <View className="flex-row items-start gap-3 rounded-xl border border-slate-200 bg-white p-3">
          <Check size={14} color={versions.length ? '#059669' : '#d97706'} /><View className="flex-1"><Text className="text-xs font-semibold text-slate-800">Tài liệu</Text><Text className="text-[11px] text-slate-500">{versions.length ? 'Có phiên bản để lựa chọn khi mở ký.' : 'Chưa có phiên bản tài liệu.'}</Text>
            {!versions.length ? <SecondaryButton label="Tải tài liệu" onPress={() => navigate('/contracts/' + id + '/versions/new')} /> : null}</View>
        </View>
      </View>
      <Card className="gap-3">
        <Text className="text-xs font-bold text-slate-900">Thêm người ký</Text><Text className="text-[11px] text-slate-500">Email đã đăng ký sẽ ký bằng tài khoản; email chưa đăng ký sẽ nhận lời mời và xác minh OTP khi mở ký.</Text>
        <Field label="Họ tên" required value={name} onChangeText={setName} maxLength={255} readOnly={busy} placeholder="Nguyễn Văn A" />
        <Field label="Email" required value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" maxLength={320} readOnly={busy} placeholder="signer@example.com" />
        <Field label="Vai trò ký" value={role} onChangeText={setRole} maxLength={100} readOnly={busy} hint="Không bắt buộc" placeholder="Đại diện pháp luật" />
        <PrimaryButton label={busy ? 'Đang xử lý...' : 'Thêm người ký'} icon={UserPlus} disabled={busy || resource.loading} onPress={() => void add()} />
      </Card>
    </> : null}
    {startOpen || removeTarget || renewTarget ? <SigningConfirmation title={renewTarget ? 'Tạo lại lời mời?' : removeTarget ? 'Xoá người ký?' : 'Mở hợp đồng để ký?'} error={dialogError} busy={busy} disabled={!renewTarget && !removeTarget && !selectedVersion} onClose={closeDialog} onConfirm={() => void confirm()}>
      {renewTarget ? <Text className="text-xs text-slate-600">Tạo lời mời mới cho {renewTarget.fullName}? Lời mời và OTP cũ sẽ không còn hiệu lực.</Text> : removeTarget ? <Text className="text-xs text-slate-600">Xoá {removeTarget.fullName} khỏi danh sách người ký?</Text> : <>
        <Text className="text-xs text-slate-600">Chọn chính xác phiên bản mà mọi người sẽ ký. Phiên bản này và danh sách người ký sẽ được cố định khi mở ký.</Text>
        <View pointerEvents={busy ? 'none' : 'auto'}><SelectField options={versionOptions} value={selectedVersion ? versionOptions[versions.indexOf(selectedVersion) + 1] : versionOptions[0]} onChange={label => setVersionId(versions[versionOptions.indexOf(label) - 1]?.id ?? '')} /></View>
        {selectedVersion ? <View className="gap-2 rounded-lg bg-slate-50 p-3"><Text className="text-xs font-semibold text-slate-800">Phiên bản {selectedVersion.versionNumber} sẽ được cố định</Text><Text className="text-xs text-slate-600">{selectedVersion.changeNote ?? 'Không có ghi chú thay đổi.'}</Text><Text selectable className="font-mono text-[11px] text-slate-600">{selectedVersion.fileHash}</Text></View> : null}
      </>}
    </SigningConfirmation> : null}
    {visibleInvitation ? <InvitationDialog signerName={visibleInvitation.signerName} invitation={visibleInvitation.invitation} onClose={() => setVisibleInvitation(undefined)} /> : null}
  </Screen>;
}

