import { useEffect, useRef, useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { Clock, KeyRound, RotateCw } from 'lucide-react-native';
import { GuestShell } from '@/components/contracthub/guest-shell';
import { PrimaryButton, SecondaryButton } from '@/components/contracthub/ui';
import { requestGuestOtp, verifyGuestOtp } from '@/lib/signing/guest-api';
import { guestSigningError } from '@/lib/signing/guest-error';
import { useGuestSigning } from '@/lib/signing/guest-session';
import { useExpiry } from '@/lib/signing/use-expiry';

export default function VerifyOtpScreen() {
  const session = useGuestSigning();
  const router = useRouter();
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [active, setActive] = useState(0);
  const inputs = useRef<(TextInput | null)[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const lock = useRef(false);
  const mounted = useRef(true);
  const validity = useExpiry(session.challenge?.expiresAt);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  if (session.loading) return null;
  if (session.authorization) return <Redirect href="/signing/sign-document" />;
  if (!session.challenge || !session.invitation) return <Redirect href="/signing/enter-code" />;
  const challenge = session.challenge;
  const setDigit = (index: number, value: string) => {
    const text = value.replace(/\D/g, '');
    if (text.length > 1) {
      const next = [...digits];
      text.slice(0, 6 - index).split('').forEach((digit, offset) => { next[index + offset] = digit; });
      setDigits(next); inputs.current[Math.min(5, index + text.length)]?.focus();
    } else { setDigits(prev => prev.map((item, i) => i === index ? text : item)); if (text && index < 5) inputs.current[index + 1]?.focus(); }
  };
  const run = async (resend: boolean) => {
    if (lock.current) return;
    if (!resend && (validity.expired || Date.parse(challenge.expiresAt) <= Date.now())) { setError('OTP đã hết hạn. Vui lòng gửi lại OTP.'); return; }
    const otp = digits.join('');
    if (!resend && !/^\d{6}$/.test(otp)) { setError('OTP phải gồm đúng 6 chữ số.'); return; }
    lock.current = true; setBusy(true); setError('');
    try {
      if (resend) {
        const next = await requestGuestOtp(session.invitation);
        if (mounted.current) { session.begin(session.invitation, next); setDigits(['', '', '', '', '', '']); inputs.current[0]?.focus(); }
      } else {
        const authorization = await verifyGuestOtp(session.invitation, otp);
        if (mounted.current) { session.authorize(authorization); setDigits(['', '', '', '', '', '']); router.replace('/signing/sign-document'); }
      }
    } catch (cause) { if (mounted.current) setError(guestSigningError(cause)); }
    finally { lock.current = false; if (mounted.current) setBusy(false); }
  };
  return <GuestShell step={1} backDisabled={busy} onBack={() => { if (!lock.current) { session.clear(); router.replace('/signing/enter-code'); } }}><View className="gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
    <View className="flex-row items-center gap-3"><KeyRound size={18} color="#2563eb" /><Text className="text-base font-bold text-slate-900">Nhập mã OTP</Text></View>
    <Text className="text-xs text-slate-500">Nhập mã gồm 6 chữ số được gửi cho bạn. Hạn dùng: {new Date(challenge.expiresAt).toLocaleString('vi-VN')}</Text>
    <View className="flex-row items-center gap-2 rounded-xl border border-sky-100 bg-sky-50 px-3 py-2"><Clock size={14} color="#0284c7" /><Text className="text-xs font-medium text-sky-700">{validity.expired ? 'OTP đã hết hạn' : 'Mã còn hiệu lực ' + validity.label}</Text></View>
    {challenge.developmentOtp ? <View className="gap-1 rounded-xl border border-amber-200 bg-amber-50 p-3"><Text className="text-xs font-bold text-amber-900">Mã kiểm thử · Chỉ môi trường local</Text><Text className="font-mono text-xs font-bold text-amber-800">{challenge.developmentOtp}</Text></View> : null}
    <View><Text className="mb-2 text-xs font-semibold text-slate-700">Mã OTP</Text><View className="flex-row gap-2">{digits.map((digit, index) => <TextInput key={index} ref={node => { inputs.current[index] = node; }} value={digit} editable={!busy && !validity.expired}
      onChangeText={value => setDigit(index, value)} onKeyPress={({ nativeEvent }) => { if (nativeEvent.key === 'Backspace' && !digits[index] && index > 0) inputs.current[index - 1]?.focus(); }} onFocus={() => setActive(index)} keyboardType="number-pad" maxLength={6} selectTextOnFocus autoComplete="one-time-code"
      className={`h-12 flex-1 rounded-xl border-2 p-0 text-center text-lg font-bold text-slate-800 ${active === index ? 'border-blue-600 bg-white' : 'border-slate-200 bg-slate-50/40'}`} />)}</View><Text className="mt-2 text-[11px] text-slate-400">Mỗi lần gửi lại sẽ thay thế OTP trước đó.</Text></View>
    {error ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{error}</Text> : null}
    <PrimaryButton icon={KeyRound} label={busy ? 'Đang xử lý...' : 'Xác minh OTP'} disabled={busy || validity.expired} onPress={() => void run(false)} />
    <PrimaryButton icon={RotateCw} label="Gửi lại OTP" disabled={busy} onPress={() => void run(true)} />
    <SecondaryButton label="Dùng lời mời khác" onPress={() => { if (!lock.current) { session.clear(); router.replace('/signing/enter-code'); } }} />
  </View></GuestShell>;
}
