import { useEffect, useRef, useState } from 'react';
import { Platform, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import { KeyRound } from 'lucide-react-native';
import { GuestShell } from '@/components/contracthub/guest-shell';
import { Field, PrimaryButton } from '@/components/contracthub/ui';
import { invitationToken, requestGuestOtp } from '@/lib/signing/guest-api';
import { guestSigningError } from '@/lib/signing/guest-error';
import { useGuestSigning } from '@/lib/signing/guest-session';

let lastIncomingInvitation = '';
export default function EnterCodeScreen() {
  const session = useGuestSigning();
  const router = useRouter();
  const url = Linking.useURL();
  const incoming = Platform.OS === 'web'
    ? (typeof window !== 'undefined' ? window.location.hash : '') : url && url.includes('#') ? url.slice(url.indexOf('#')) : '';
  const rawSeed = incoming.startsWith('#') ? new URLSearchParams(incoming.slice(1)).get('invitation') ?? '' : '';
  const seed = rawSeed === lastIncomingInvitation ? '' : rawSeed;
  const [code, setCode] = useState(seed);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const seen = useRef('');
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  useEffect(() => {
    if (seed && seen.current !== seed) {
      seen.current = seed; lastIncomingInvitation = seed; session.clear(); setCode(seed);
      if (typeof window !== 'undefined') window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
      return;
    }
    if (session.loading || busy || seed) return;
    if (session.result) router.replace('/signing/success');
    else if (session.authorization) router.replace('/signing/sign-document');
    else if (session.challenge) router.replace('/signing/verify-otp');
  }, [seed, session.loading, session.authorization, session.challenge, session.result, busy, router]);
  const request = async () => {
    if (lock.current) return;
    let token: string;
    try { token = invitationToken(code); } catch (cause) { setError(guestSigningError(cause)); return; }
    lock.current = true; setBusy(true); setError('');
    try {
      const challenge = await requestGuestOtp(token);
      if (!mounted.current) return;
      session.begin(token, challenge); router.replace('/signing/verify-otp');
    } catch (cause) { if (mounted.current) setError(guestSigningError(cause)); }
    finally { lock.current = false; if (mounted.current) setBusy(false); }
  };
  return <GuestShell step={0} backDisabled={busy}><View className="gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-md">
    <View className="h-10 w-10 items-center justify-center rounded-xl border border-blue-100 bg-blue-50"><KeyRound size={20} color="#0052cc" /></View>
    <View><Text className="text-base font-bold text-slate-900">Xác nhận lời mời ký</Text><Text className="mt-1 text-[13px] leading-normal text-slate-500">Dán mã hoặc liên kết trong lời mời được người quản lý tài liệu gửi cho bạn để yêu cầu OTP.</Text></View>
    <Field label="Mã lời mời" value={code} onChangeText={setCode} autoCapitalize="none" autoCorrect={false} secureTextEntry readOnly={busy} placeholder="Nhập mã lời mời ký..." hint="Mã có từ 32 đến 256 ký tự và phân biệt chữ hoa, chữ thường." />
    {error ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{error}</Text> : null}
    <PrimaryButton icon={KeyRound} label={busy ? 'Đang yêu cầu OTP...' : 'Yêu cầu OTP'} disabled={busy || session.loading} onPress={() => void request()} />
  </View></GuestShell>;
}
