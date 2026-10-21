import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, ScrollView, Text, View } from 'react-native';
import { Field, PrimaryButton, SecondaryButton } from '@/components/contracthub/ui';
import { decisionReason } from '@/lib/document-lifecycle/api';
import { getLifecycleError } from '@/lib/document-lifecycle/error';

export function LifecycleActionButton({ label, title, description, needsReason = false, disabled = false, onConfirm, onBusyChange }: {
  label: string; title: string; description: string; needsReason?: boolean; disabled?: boolean;
  onConfirm: (reason?: string) => Promise<void>; onBusyChange?: (busy: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const lock = useRef(false);
  const mounted = useRef(false);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const close = () => { if (!lock.current) { setOpen(false); setReason(''); setError(''); } };
  const submit = async () => {
    if (lock.current || disabled) return;
    let value: string | undefined;
    try { value = needsReason ? decisionReason(reason) : undefined; } catch (cause) { setError((cause as Error).message); return; }
    lock.current = true; setBusy(true); setError(''); onBusyChange?.(true);
    try { await onConfirm(value); if (mounted.current) { setOpen(false); setReason(''); } }
    catch (cause) { if (mounted.current) setError(getLifecycleError(cause)); }
    finally { lock.current = false; if (mounted.current) { setBusy(false); onBusyChange?.(false); } }
  };
  return <>
    <SecondaryButton label={label} disabled={disabled || busy} onPress={() => { if (!lock.current) setOpen(true); }} />
    {open ? <Modal visible transparent animationType="fade" onRequestClose={close}><KeyboardAvoidingView className="flex-1 justify-center bg-black/40 px-5" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View accessibilityViewIsModal className="max-h-[85%] w-full rounded-2xl bg-white p-5"><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 16 }}>
        <Text className="text-base font-bold text-slate-900">{title}</Text><Text className="text-xs text-slate-600">{description}</Text>
        {needsReason ? <Field label="Lý do" hint="5–1.000 ký tự; được chia sẻ với những người tham gia hồ sơ." multiline maxLength={1000} value={reason} onChangeText={setReason} editable={!busy} inputClassName="min-h-24" /> : null}
        {error ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{error}</Text> : null}
        <PrimaryButton label={busy ? 'Đang xử lý...' : label} disabled={disabled || busy} onPress={() => void submit()} />
        <SecondaryButton label="Quay lại" disabled={busy} onPress={close} />
      </ScrollView></View>
    </KeyboardAvoidingView></Modal> : null}
  </>;
}
export function DeclineSigningButton({ documentLabel, onDecline, disabled, onBusyChange }: { documentLabel: string; onDecline: (reason: string) => Promise<void>; disabled?: boolean; onBusyChange?: (busy: boolean) => void }) {
  return <LifecycleActionButton label="Từ chối ký" title={'Từ chối ký ' + documentLabel + '?'} needsReason disabled={disabled} onBusyChange={onBusyChange}
    description="Yêu cầu ký tài liệu này sẽ kết thúc cho tất cả người tham gia. Lý do được chia sẻ với chủ sở hữu. Chữ ký và bằng chứng đã có được giữ nguyên; không thể đổi lại quyết định trong yêu cầu này."
    onConfirm={reason => onDecline(reason!)} />;
}
