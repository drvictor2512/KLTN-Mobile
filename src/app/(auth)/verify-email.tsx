import { useRef, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AtSign, Check, CircleCheck, ChevronLeft, Clock, RefreshCw } from 'lucide-react-native';

import { Logo } from '@/components/contracthub/brand';
import { useCountdown } from '@/hooks/use-countdown';
import { currentUser } from '@/data/mock';
import { goBack, replace } from '@/lib/navigate';

export default function VerifyEmailScreen() {
  const insets = useSafeAreaInsets();
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [notice, setNotice] = useState(true);
  const inputs = useRef<(TextInput | null)[]>([]);
  const validity = useCountdown(300);
  const resend = useCountdown(60);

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
      keyboardType="number-pad"
      maxLength={1}
      selectTextOnFocus
      className="h-8 w-7 p-0 text-center font-mono text-base font-semibold text-slate-800"
    />
  );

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
            <Text className="text-xs font-semibold tracking-wide text-sky-800">Mã còn hiệu lực {validity.label}</Text>
          </View>

          <View>
            <Text className="mb-1.5 text-xs font-semibold text-slate-700">Email</Text>
            <View>
              <TextInput
                editable={false}
                value={currentUser.email}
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
              onPress={() => replace('/dashboard')}
              className="flex-row items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 shadow-sm shadow-blue-500/20 active:opacity-80">
              <CircleCheck size={16} color="#fff" />
              <Text className="text-sm font-medium text-white">Xác minh email</Text>
            </Pressable>
            <Pressable
              disabled={resend.remaining > 0}
              onPress={() => {
                resend.reset();
                validity.reset();
                setDigits(['', '', '', '', '', '']);
                setNotice(true);
              }}
              className="flex-row items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 active:bg-slate-100">
              <RefreshCw size={14} color="#94a3b8" />
              <Text className="text-xs font-medium text-slate-500">
                {resend.remaining > 0 ? `Gửi lại sau ${resend.label}` : 'Gửi lại mã'}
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
