import { useEffect, useRef, useState } from 'react';
import { Platform, Text } from 'react-native';
import * as Linking from 'expo-linking';
import { Field, PrimaryButton, SecondaryButton } from '@/components/contracthub/ui';
import { RecoveryShell } from '@/components/contracthub/recovery-shell';
import { readPasswordResetToken, resetPassword, resetPasswordSchema } from '@/lib/auth/password-reset';
import { getAuthErrorMessage } from '@/lib/auth/auth-error-message';
import { useAuth } from '@/lib/auth/auth-context';
import { navigate, replace } from '@/lib/navigate';

export default function ResetPasswordScreen() {
  const incoming = Linking.useURL();
  const { endSession } = useAuth();
  const [token, setToken] = useState<string | null>(null);
  const [link, setLink] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const seen = useRef('');
  const lock = useRef(false);
  const controller = useRef<AbortController | null>(null);
  useEffect(() => { controller.current = new AbortController(); return () => controller.current?.abort(); }, []);
  useEffect(() => {
    const url = Platform.OS === 'web' && typeof window !== 'undefined' ? window.location.hash : incoming ?? '';
    if (!url || seen.current === url || success) return;
    seen.current = url;
    const value = readPasswordResetToken(url);
    if (value) setToken(value);
    if (Platform.OS === 'web' && typeof window !== 'undefined') window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
  }, [incoming, success]);
  const submit = async () => {
    const active = controller.current;
    if (lock.current || !active || active.signal.aborted || !token) return;
    const values = resetPasswordSchema.safeParse({ newPassword, confirmPassword });
    if (!values.success) { setError(values.error.issues[0].message); return; }
    lock.current = true; setBusy(true); setError('');
    try {
      await resetPassword(token, values.data.newPassword, active.signal);
      await endSession();
      if (!active.signal.aborted) { setToken(null); setNewPassword(''); setConfirmPassword(''); setSuccess(true); }
    } catch (cause) { if (!active.signal.aborted) setError(getAuthErrorMessage(cause, 'Không thể đặt lại mật khẩu. Vui lòng thử lại hoặc yêu cầu liên kết mới.')); }
    finally { if (!active.signal.aborted) { lock.current = false; setBusy(false); } }
  };
  return <RecoveryShell title="Đặt lại mật khẩu" busy={busy}>
    <Text className="text-xs text-slate-500">Mật khẩu từ 12–128 ký tự. Khi thành công, mọi phiên đăng nhập cũ sẽ bị thu hồi.</Text>
    {success ? <Text className="text-sm font-semibold text-emerald-700">Đã đặt lại mật khẩu. Hãy đăng nhập bằng mật khẩu mới.</Text> : !token ? <>
      <Field label="Liên kết khôi phục trong email" value={link} onChangeText={setLink} autoCapitalize="none" autoCorrect={false} secureTextEntry />
      <SecondaryButton label="Mở liên kết khôi phục" onPress={() => { const value = readPasswordResetToken(link); setLink(''); setToken(value); setError(value ? '' : 'Liên kết khôi phục không hợp lệ. Hãy dùng liên kết mới nhất trong email.'); }} />
    </> : <>
      <Field label="Mật khẩu mới" value={newPassword} onChangeText={setNewPassword} secureTextEntry autoCapitalize="none" autoComplete="new-password" maxLength={128} editable={!busy} />
      <Field label="Xác nhận mật khẩu mới" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry autoCapitalize="none" autoComplete="new-password" maxLength={128} editable={!busy} />
      <PrimaryButton label={busy ? 'Đang đặt lại...' : 'Lưu mật khẩu mới'} disabled={busy} onPress={() => void submit()} />
    </>}
    {error ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{error}</Text> : null}
    {!success ? <SecondaryButton label="Yêu cầu liên kết mới" disabled={busy} onPress={() => { setToken(null); replace('/forgot-password'); }} /> : null}
    <SecondaryButton label="Quay lại đăng nhập" disabled={busy} onPress={() => navigate('/login')} />
  </RecoveryShell>;
}
