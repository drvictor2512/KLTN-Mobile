import { useRef, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { Clock, KeyRound, RotateCw } from 'lucide-react-native';

import { GuestShell } from '@/components/contracthub/guest-shell';
import { guestSession } from '@/data/mock';
import { useCountdown } from '@/hooks/use-countdown';
import { goBack, navigate } from '@/lib/navigate';

export default function VerifyOtpScreen() {
  const [digits, setDigits] = useState<string[]>(['8', '0', '9', '', '', '']);
  const [active, setActive] = useState(3);
  const inputs = useRef<(TextInput | null)[]>([]);
  const validity = useCountdown(298);

  const setDigit = (index: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    setDigits((prev) => prev.map((item, i) => (i === index ? digit : item)));
    if (digit && index < 5) inputs.current[index + 1]?.focus();
  };

  return (
    <GuestShell step={1}>
      <View className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <View className="mb-2.5 flex-row items-center gap-3">
          <View className="h-9 w-9 items-center justify-center rounded-xl border border-blue-100 bg-blue-50">
            <KeyRound size={16} color="#2563eb" />
          </View>
          <Text className="text-base font-bold text-slate-900">Nhập mã OTP</Text>
        </View>
        <Text className="mb-3.5 text-xs leading-normal text-slate-500">
          Nhập mã gồm 6 chữ số được gửi cho bạn. Hạn dùng:{' '}
          <Text className="font-medium text-slate-700">{guestSession.otpExpiresAt}</Text>
        </Text>

        <View className="mb-3.5 flex-row items-center gap-2 rounded-xl border border-sky-100 bg-sky-50 px-3 py-2">
          <Clock size={14} color="#0284c7" />
          <Text className="text-xs font-medium text-sky-700">
            Mã còn hiệu lực <Text className="font-bold">{validity.label}</Text>
          </Text>
        </View>

        <View className="mb-4 rounded-xl border border-amber-200/90 bg-amber-50/80 p-3">
          <View className="mb-1 flex-row flex-wrap items-center gap-2">
            <Text className="text-xs font-bold text-amber-900">Mã kiểm thử</Text>
            <View className="rounded-full border border-amber-300 bg-white/90 px-2 py-0.5">
              <Text className="text-[10px] font-medium text-amber-800">Chỉ môi trường local</Text>
            </View>
          </View>
          <Text className="text-[11px] leading-tight text-amber-800/90">
            Môi trường hiện tại cung cấp mã OTP trực tiếp để kiểm thử:{' '}
            <Text className="font-mono font-bold tracking-widest text-slate-900">{guestSession.testOtp}</Text>
          </Text>
        </View>

        <View className="mb-2 mt-1">
          <Text className="mb-2 text-xs font-semibold text-slate-700">Mã OTP</Text>
          <View className="flex-row gap-2">
            {digits.map((digit, index) => (
              <TextInput
                key={index}
                ref={(node) => {
                  inputs.current[index] = node;
                }}
                value={digit}
                onChangeText={(value) => setDigit(index, value)}
                onKeyPress={({ nativeEvent }) => {
                  if (nativeEvent.key === 'Backspace' && !digits[index] && index > 0) inputs.current[index - 1]?.focus();
                }}
                onFocus={() => setActive(index)}
                keyboardType="number-pad"
                maxLength={1}
                selectTextOnFocus
                className={`h-12 flex-1 rounded-xl border-2 p-0 text-center text-lg font-bold text-slate-800 ${
                  active === index ? 'border-blue-600 bg-white' : 'border-slate-200 bg-slate-50/40'
                }`}
              />
            ))}
          </View>
          <Text className="mt-2 text-[11px] text-slate-400">Mỗi lần gửi lại sẽ thay thế OTP trước đó.</Text>
        </View>

        <Pressable
          onPress={() => navigate('/signing/sign-document')}
          className="mt-4 flex-row items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 shadow-md shadow-blue-500/25 active:opacity-80">
          <KeyRound size={14} color="#fff" />
          <Text className="text-sm font-semibold text-white">Xác minh OTP</Text>
        </Pressable>

        <View className="my-4 h-px bg-slate-100" />
        <View className="flex-row items-center justify-between pt-0.5">
          <Pressable onPress={() => goBack('/signing/enter-code')}>
            <Text className="text-xs font-medium text-slate-600">Dùng lời mời khác</Text>
          </Pressable>
          <Pressable
            onPress={() => validity.reset()}
            className="flex-row items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100 px-3 py-1.5 active:bg-slate-200">
            <RotateCw size={12} color="#475569" />
            <Text className="text-xs font-semibold text-slate-700">Gửi lại OTP</Text>
          </Pressable>
        </View>
      </View>
    </GuestShell>
  );
}
