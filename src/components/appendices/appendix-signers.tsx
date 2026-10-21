import { signingDeadlineReason } from '@/lib/document-lifecycle/utils';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { Send, UserPlus } from 'lucide-react-native';
import Toast from 'react-native-toast-message';
import { Card, Field, PrimaryButton, SecondaryButton } from '@/components/contracthub/ui';
import { SigningConfirmation } from '@/components/signing/confirmation-dialog';
import { InvitationDialog } from '@/components/signing/invitation-dialog';
import { useAuth } from '@/lib/auth/auth-context';
import { canChangeAppendix } from '@/lib/appendices/utils';
import type { Appendix } from '@/lib/appendices/types';
import type { Contract } from '@/lib/contracts/types';
import { createAppendixSigner, listAppendixSigners, removeSigner, renewSignerInvitation, startAppendixSigning } from '@/lib/signing/api';
import { useSigningResource } from '@/lib/signing/use-signing-resource';
import { signerLabel, signerSchema, signingError, canRenewSignerInvitation } from '@/lib/signing/utils';
import type { Invitation, Signer } from '@/lib/signing/types';
import { navigate } from '@/lib/navigate';

type Action = { kind: 'start' } | { kind: 'remove' | 'renew'; signer: Signer };
export function AppendixSigners({ contract, appendix, onStarted }: { contract: Contract; appendix: Appendix; onStarted: () => void }) {
  const { user } = useAuth();
  const resource = useSigningResource(useCallback(signal => listAppendixSigners(appendix.id, signal), [appendix.id]));
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [error, setError] = useState('');
  const [dialogError, setDialogError] = useState('');
  const [busy, setBusy] = useState(false);
  const [action, setAction] = useState<Action>();
  const [invitation, setInvitation] = useState<{ signerName: string; invitation: Invitation }>();
  const lock = useRef(false);
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const canManage = canChangeAppendix(contract.status, appendix.status, contract.archivedAt, appendix.archivedAt);
  const startReason = signingDeadlineReason(contract.expiryDate) ?? (!['SIGNED', 'ACTIVE'].includes(contract.status) ? 'Hợp đồng gốc phải được ký đủ và chưa hết hạn trước khi mời ký phụ lục.' : undefined);
  const mine = resource.data?.find(signer => !!user && signer.userId === user.id);
  const add = async (self = false) => {
    if (lock.current || !canManage || resource.loading || !resource.data || (self && !user)) return;
    const parsed = signerSchema.safeParse(self && user ? { fullName: user.fullName, email: user.email, signerRole: 'Người tạo tài liệu' } : { fullName: name, email, signerRole: role });
    if (!parsed.success) { setError(parsed.error.issues.map(issue => issue.message).join(' ')); return; }
    lock.current = true; setBusy(true); setError('');
    try {
      const result = await createAppendixSigner(appendix.id, parsed.data);
      if (!mounted.current) return;
      resource.updateData(previous => previous ? [...previous.filter(signer => signer.id !== result.signer.id), result.signer] : previous);
      if (result.invitationToken && result.invitationExpiresAt) setInvitation({ signerName: result.signer.fullName, invitation: {
        invitationToken: result.invitationToken, invitationExpiresAt: result.invitationExpiresAt, invitationDeliveryStatus: result.signer.invitationDeliveryStatus,
      } });
      if (!self) { setName(''); setEmail(''); setRole(''); }
      await resource.refresh();
      if (mounted.current) Toast.show({ type: 'success', text1: 'Đã thêm người ký phụ lục.' });
    } catch (cause) { if (mounted.current) setError(signingError(cause)); }
    finally { lock.current = false; if (mounted.current) setBusy(false); }
  };
  const open = (next: Action) => { if (!lock.current) { setDialogError(''); setAction(next); } };
  const confirm = async () => {
    if (lock.current || resource.loading || !action) return;
    if (action.kind !== 'renew' && !canManage) { setDialogError('Chỉ có thể thay đổi người ký và mở ký khi phụ lục còn là bản nháp và hợp đồng cho phép.'); return; }
    if (action.kind === 'start' && startReason) { setDialogError(startReason); return; }
    if (action.kind === 'start' && !resource.data?.length) { setDialogError('Cần thêm ít nhất một người ký trước khi mở ký.'); return; }
    if (action.kind === 'remove' && action.signer.status !== 'PENDING') { setDialogError('Chỉ người ký đang chờ mới có thể được xoá.'); return; }
    if (action.kind === 'renew' && !canRenewSignerInvitation(action.signer, appendix, contract)) { setDialogError('Yêu cầu ký đã kết thúc hoặc không còn cho phép gửi lời mời.'); return; }
    lock.current = true; setBusy(true); setDialogError('');
    try {
      if (action.kind === 'renew') {
        const renewed = await renewSignerInvitation(action.signer.id);
        if (mounted.current) setInvitation({ signerName: action.signer.fullName, invitation: renewed });
      } else if (action.kind === 'remove') {
        await removeSigner(action.signer.id);
        if (mounted.current) resource.updateData(previous => previous?.filter(signer => signer.id !== action.signer.id));
      }
      else await startAppendixSigning(appendix.id);
      if (!mounted.current) return;
      setAction(undefined); await resource.refresh();
      if (!mounted.current) return;
      Toast.show({ type: 'success', text1: action.kind === 'start' ? 'Đã mở phụ lục để ký.' : action.kind === 'remove' ? 'Đã xoá người ký.' : 'Đã tạo lại lời mời.' });
      if (action.kind === 'start') onStarted();
    } catch (cause) { if (mounted.current) setDialogError(signingError(cause)); }
    finally { lock.current = false; if (mounted.current) setBusy(false); }
  };
  return <Card className="gap-3">
    <Text className="text-sm font-semibold text-slate-900">Người ký phụ lục</Text>
    {resource.loading ? <ActivityIndicator color="#0052cc" /> : null}
    {resource.error ? <><Text className="text-xs text-rose-600">{resource.error}</Text><SecondaryButton label="Tải lại người ký" onPress={resource.retry} /></> : null}
    {error ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{error}</Text> : null}
    {resource.data ? <Text className="text-[11px] text-slate-500">{resource.data.length} người ký · {resource.data.filter(signer => signer.status === 'SIGNED').length} đã ký</Text> : null}
    {resource.data?.map(signer => <View key={signer.id} className="gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
      <Text className="text-xs font-semibold text-slate-800">{signer.fullName}</Text><Text className="text-[11px] text-slate-500">{signer.email}</Text>
      <Text className="text-[11px] text-slate-500">{signer.signerRole ?? 'Chưa chỉ định vai trò'} · {signerLabel(signer, canManage)} · {signer.userId ? 'Tài khoản' : 'Khách'}</Text>
      {signer.declineReason ? <Text className="text-xs text-rose-600">Lý do từ chối: {signer.declineReason}</Text> : null}
      {!signer.userId ? <><Text className="text-[11px] text-amber-600">{signer.invitationDeliveryStatus === 'SENT' ? 'Đã gửi lời mời' : signer.invitationDeliveryStatus === 'FAILED' ? 'Gửi lời mời thất bại' : signer.invitationDeliveryStatus === 'NOT_SENT' ? 'Sẽ gửi lời mời khi bắt đầu ký' : 'Đang gửi lời mời'}</Text>
        {signer.invitationExpiresAt ? <Text className="text-[11px] text-slate-500">Hết hạn: {new Date(signer.invitationExpiresAt).toLocaleString('vi-VN')}</Text> : null}
        {canRenewSignerInvitation(signer, appendix, contract) ? <SecondaryButton label="Tạo lại lời mời" onPress={() => open({ kind: 'renew', signer })} /> : null}
      </> : null}
      {signer.signedAt ? <Text className="text-[11px] text-slate-500">Đã ký lúc {new Date(signer.signedAt).toLocaleString('vi-VN')}</Text> : null}
      {canManage && signer.status === 'PENDING' ? <SecondaryButton label="Xoá người ký" onPress={() => open({ kind: 'remove', signer })} /> : null}
    </View>)}
    {canManage ? <>
      <Text className="text-xs text-slate-500">Người tạo không tự động trở thành người ký. Thêm chính mình nếu bạn cần ký phụ lục.</Text>
      {!mine ? <PrimaryButton icon={UserPlus} label="Tôi cũng là người ký" disabled={busy || resource.loading || !resource.data || !user} onPress={() => void add(true)} /> : <Text className="text-xs text-slate-500">Bạn đã có trong danh sách người ký.</Text>}
      <Field label="Họ tên người ký" required value={name} onChangeText={setName} maxLength={255} readOnly={busy} />
      <Field label="Email" required value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" maxLength={320} readOnly={busy} />
      <Field label="Vai trò ký" value={role} onChangeText={setRole} maxLength={100} hint="Không bắt buộc" readOnly={busy} />
      <Text className="text-[11px] text-slate-500">Email đã đăng ký sẽ ký bằng tài khoản; khách sẽ nhận lời mời để xác minh OTP.</Text>
      <PrimaryButton icon={UserPlus} label={busy ? 'Đang xử lý...' : 'Thêm người ký'} disabled={busy || resource.loading || !resource.data} onPress={() => void add()} />
      <PrimaryButton icon={Send} label="Bắt đầu ký phụ lục" disabled={busy || resource.loading || !resource.data?.length || Boolean(startReason)} onPress={() => open({ kind: 'start' })} />
      {startReason ? <Text className="text-xs text-amber-700">{startReason}</Text> : null}
      {resource.data?.length === 0 ? <Text className="text-xs text-amber-700">Cần thêm ít nhất một người ký trước khi bắt đầu.</Text> : null}
    </> : <Text className="text-xs text-slate-500">Chỉ có thể thay đổi danh sách người ký khi phụ lục còn là bản nháp và trạng thái hợp đồng cho phép.</Text>}
    {mine && !canManage ? <SecondaryButton label="Mở lượt ký của tôi" onPress={() => navigate('/to-sign')} /> : null}
    {action ? <SigningConfirmation title={action.kind === 'start' ? 'Mở phụ lục để ký?' : action.kind === 'remove' ? 'Xoá người ký?' : 'Tạo lại lời mời?'} busy={busy} error={dialogError} onClose={() => { if (!lock.current) setAction(undefined); }} onConfirm={() => void confirm()}>
      {action.kind === 'start' ? <><Text className="text-xs text-slate-600">{appendix.code} · {appendix.title}</Text><Text className="text-xs text-slate-600">Bản nháp sẽ chuyển sang trạng thái chờ ký. Sau bước này không thể thay đổi nội dung hoặc danh sách người ký.</Text><Text selectable className="font-mono text-[11px] text-slate-500">SHA-256: {appendix.fileHash}</Text></>
        : <Text className="text-xs text-slate-600">{action.kind === 'remove' ? 'Xoá ' + action.signer.fullName + ' khỏi danh sách người ký?' : 'Tạo lời mời mới cho ' + action.signer.fullName + '? Lời mời và OTP cũ sẽ không còn hiệu lực.'}</Text>}
    </SigningConfirmation> : null}
    {invitation ? <InvitationDialog signerName={invitation.signerName} invitation={invitation.invitation} onClose={() => setInvitation(undefined)} /> : null}
  </Card>;
}
