import { useEffect, useRef, useState } from 'react';
import { Text } from 'react-native';
import { Field, PrimaryButton, SecondaryButton } from '@/components/contracthub/ui';
import { RecoveryShell } from '@/components/contracthub/recovery-shell';
import { recoveryEmailSchema, requestPasswordReset } from '@/lib/auth/password-reset';
import { getAuthErrorMessage } from '@/lib/auth/auth-error-message';
import { navigate } from '@/lib/navigate';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [deadline, setDeadline] = useState(0);
  const [now, setNow] = useState(Date.now);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const lock = useRef(false);
  const controller = useRef<AbortController | null>(null);
  useEffect(() => {
    controller.current = new AbortController();
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => { controller.current?.abort(); clearInterval(timer); };
  }, []);
  const remaining = Math.max(0, Math.ceil((deadline - now) / 1000));
  const submit = async () => {
    const active = controller.current;
    if (!active || active.signal.aborted || lock.current || Date.now() < deadline) return;
    const parsed = recoveryEmailSchema.safeParse(email);
    if (!parsed.success) { setError(parsed.error.issues[0].message); return; }
    lock.current = true; setBusy(true); setError('');
    try {
      const result = await requestPasswordReset(parsed.data, active.signal);
      if (active.signal.aborted) return;
      setSent(true); setDeadline(Date.parse(result.resendAvailableAt)); setNow(Date.now());
    } catch (cause) { if (!active.signal.aborted) setError(getAuthErrorMessage(cause, 'Không thể gửi yêu cầu khôi phục. Vui lòng thử lại sau.')); }
    finally { if (!active.signal.aborted) { lock.current = false; setBusy(false); } }
  };
  return <RecoveryShell title="Quên mật khẩu" busy={busy}>
    <Text className="text-xs text-slate-500">Nhập email đã đăng ký để nhận liên kết đặt lại mật khẩu.</Text>
    {sent ? <Text accessibilityRole="text" className="rounded-xl bg-blue-50 p-3 text-xs text-blue-800">Nếu email thuộc tài khoản đã xác minh, hệ thống sẽ gửi liên kết có hiệu lực 15 phút. Kiểm tra cả thư rác. Chỉ liên kết mới nhất dùng được; tối đa 5 email/giờ.</Text> : null}
    <Field label="Email đã đăng ký" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" editable={!busy} maxLength={320} />
    {error ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{error}</Text> : null}
    <PrimaryButton label={busy ? 'Đang gửi...' : remaining > 0 ? `Gửi lại sau ${remaining}s` : sent ? 'Yêu cầu gửi lại liên kết' : 'Gửi yêu cầu khôi phục'} disabled={busy || remaining > 0} onPress={() => void submit()} />
    <SecondaryButton label="Đã có liên kết khôi phục" disabled={busy} onPress={() => navigate('/reset-password')} />
  </RecoveryShell>;
}
