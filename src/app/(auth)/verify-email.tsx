import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import Toast from 'react-native-toast-message';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AtSign, Check, CircleCheck, ChevronLeft, Clock, RefreshCw } from 'lucide-react-native';

import { Logo } from '@/components/contracthub/brand';
import { resendRegistrationOtp, verifyRegistration } from '@/lib/auth/auth-api';
import { useAuth } from '@/lib/auth/auth-context';
import { getAuthErrorMessage } from '@/lib/auth/auth-error-message';
import { formatOtpRemainingTime, getOtpRemainingSeconds } from '@/lib/auth/otp-expiry';
import { goBack, replace } from '@/lib/navigate';

function firstParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? '') : (value ?? '');
}

export default function VerifyEmailScreen() {
  const insets = useSafeAreaInsets();
  const { startSession } = useAuth();
  const params = useLocalSearchParams<{ email?: string; expiresAt?: string; resendAvailableAt?: string }>();
  const email = firstParam(params.email);

  const [expiresAt, setExpiresAt] = useState(() => firstParam(params.expiresAt) || null);
  const [resendAvailableAt, setResendAvailableAt] = useState(() => firstParam(params.resendAvailableAt) || null);
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [notice, setNotice] = useState(true);
  const [now, setNow] = useState(() => Date.now());
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const inputs = useRef<(TextInput | null)[]>([]);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const remainingSeconds = expiresAt ? getOtpRemainingSeconds(expiresAt, now) : 0;
  const resendRemainingSeconds = resendAvailableAt ? getOtpRemainingSeconds(resendAvailableAt, now) : 0;
  const isExpired = !expiresAt || remainingSeconds <= 0;
  const canResend = resendRemainingSeconds <= 0;
  const otp = useMemo(() => digits.join(''), [digits]);
  const isPending = isVerifying || isResending;

  const setDigit = (index: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    setDigits((prev) => prev.map((item, i) => (i === index ? digit : item)));
    if (digit && index < 5) inputs.current[index + 1]?.focus();
  };

  const onKeyPress = (index: number, key: string) => {
    if (key === 'Backspace' && !digits[index] && index > 0) inputs.current[index - 1]?.focus();
  };

  const renderBox = (index: number) => (
    <TextInput
      key={index}
      ref={(node) => {
        inputs.current[index] = node;
      }}
      value={digits[index]}
      onChangeText={(value) => setDigit(index, value)}
      onKeyPress={({ nativeEvent }) => onKeyPress(index, nativeEvent.key)}
      editable={!isPending}
      keyboardType="number-pad"
      maxLength={1}
      selectTextOnFocus
      className="h-8 w-7 p-0 text-center font-mono text-base font-semibold text-slate-800"
    />
  );

  const handleVerify = async () => {
    if (isPending || otp.length !== 6) return;

    if (isExpired) {
      Toast.show({ type: 'error', text1: 'Mã OTP đã hết hạn. Vui lòng yêu cầu gửi lại mã mới.' });
      return;
    }

    setIsVerifying(true);

    try {
      const response = await verifyRegistration({ email, otp });
      await startSession(response);
      Toast.show({ type: 'success', text1: 'Email đã được xác minh. Chào mừng bạn đến với ContractHub.' });
      replace('/dashboard');
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: getAuthErrorMessage(error, 'Không thể xác minh OTP. Vui lòng kiểm tra mã và thử lại.'),
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    if (isPending || !canResend || !email) return;

    setIsResending(true);

    try {
      const response = await resendRegistrationOtp({ email });
      setExpiresAt(response.expiresAt);
      setResendAvailableAt(response.resendAvailableAt);
      setDigits(['', '', '', '', '', '']);
      setNotice(true);
      Toast.show({ type: 'success', text1: response.message });
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: getAuthErrorMessage(error, 'Không thể gửi lại mã OTP. Vui lòng thử lại sau.'),
      });
    } finally {
      setIsResending(false);
    }
  };

  return (
    <View className="flex-1 bg-white">
      <View className="px-6" style={{ paddingTop: insets.top + 8 }}>
        <View className="flex-row items-center justify-between pb-2 pt-1">
          <Pressable
            accessibilityLabel="Quay lại"
            onPress={() => goBack('/login')}
            className="h-9 w-9 items-center justify-center rounded-full active:bg-slate-100">
            <ChevronLeft size={20} color="#475569" />
          </Pressable>
          <Logo size="sm" />
          <View className="w-9" />
        </View>
      </View>

      <ScrollView className="flex-1" contentContainerClassName="px-6 py-2" keyboardShouldPersistTaps="handled">
        {notice ? (
          <View className="mb-4 flex-row items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 p-3 shadow-sm">
            <View className="flex-1 flex-row items-center gap-2.5">
              <View className="h-5 w-5 items-center justify-center rounded-full bg-emerald-500">
                <Check size={14} color="#fff" strokeWidth={3} />
              </View>
              <Text className="flex-1 text-xs font-medium text-emerald-800">Verification code sent to your email.</Text>
            </View>
            <Pressable accessibilityLabel="Đóng thông báo" onPress={() => setNotice(false)} className="pl-1">
              <Text className="text-sm font-bold text-emerald-500">✕</Text>
            </Pressable>
          </View>
        ) : null}

        <View className="gap-4">
          <View>
            <Text className="text-xl font-bold tracking-tight text-slate-900">Xác minh email</Text>
            <Text className="mt-1.5 text-xs leading-relaxed text-slate-500">
              Nhập mã OTP gồm 6 chữ số đã gửi đến email đăng ký để hoàn tất tạo tài khoản.
            </Text>
          </View>

          <View className="flex-row items-center gap-2 rounded-xl border border-sky-100 bg-sky-50 px-3.5 py-2.5">
            <Clock size={16} color="#0284c7" />
            <Text className="text-xs font-semibold tracking-wide text-sky-800">
              {isExpired ? 'Mã đã hết hiệu lực' : `Mã còn hiệu lực ${formatOtpRemainingTime(remainingSeconds)}`}
            </Text>
          </View>

          <View>
            <Text className="mb-1.5 text-xs font-semibold text-slate-700">Email</Text>
            <View>
              <TextInput
                editable={false}
                value={email}
                className="rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-xs text-slate-600"
              />
              <View className="absolute inset-y-0 right-3 justify-center">
                <AtSign size={16} color="#94a3b8" />
              </View>
            </View>
          </View>

          <View>
            <Text className="mb-1.5 text-xs font-semibold text-slate-700">Mã OTP</Text>
            <View className="rounded-xl border-2 border-brand-500 bg-white px-3 py-2.5 shadow-sm">
              <View className="max-w-[280px] flex-row items-center justify-between self-center">
                {[0, 1, 2].map(renderBox)}
                <Text className="px-1 text-lg font-light text-slate-300">|</Text>
                {[3, 4, 5].map(renderBox)}
              </View>
            </View>
            <Text className="mt-2 text-[11px] text-slate-400">Không chia sẻ mã này với bất kỳ ai.</Text>
          </View>

          <View className="gap-2.5 pt-2">
            <Pressable
              onPress={() => void handleVerify()}
              disabled={isPending || otp.length !== 6}
              className={`flex-row items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 shadow-sm shadow-blue-500/20 active:opacity-80 ${isPending || otp.length !== 6 ? 'opacity-60' : ''}`}>
              {isVerifying ? <ActivityIndicator color="#fff" size="small" /> : <CircleCheck size={16} color="#fff" />}
              <Text className="text-sm font-medium text-white">{isVerifying ? 'Đang xác minh…' : 'Xác minh email'}</Text>
            </Pressable>
            <Pressable
              disabled={isPending || !canResend}
              onPress={() => void handleResend()}
              className="flex-row items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 active:bg-slate-100">
              {isResending ? (
                <ActivityIndicator color="#94a3b8" size="small" />
              ) : (
                <RefreshCw size={14} color="#94a3b8" />
              )}
              <Text className="text-xs font-medium text-slate-500">
                {canResend ? 'Gửi lại mã' : `Gửi lại sau ${formatOtpRemainingTime(resendRemainingSeconds)}`}
              </Text>
            </Pressable>
          </View>

          <Pressable onPress={() => replace('/login')} className="items-center pt-1">
            <Text className="text-xs font-medium text-slate-600">Quay lại đăng nhập</Text>
          </Pressable>
        </View>
      </ScrollView>

      <View className="border-t border-slate-50 bg-white py-4" style={{ paddingBottom: insets.bottom + 8 }}>
        <Text className="text-center text-[11px] text-slate-400">ContractHub · Quản lý hợp đồng điện tử</Text>
      </View>
    </View>
  );
}

