import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { KeyRound } from 'lucide-react-native';

import { GuestShell } from '@/components/contracthub/guest-shell';
import { navigate } from '@/lib/navigate';

export default function EnterCodeScreen() {
  const [code, setCode] = useState('');

  return (
    <GuestShell step={0}>
      <View className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-md">
        <View className="mb-3.5 h-10 w-10 items-center justify-center rounded-xl border border-blue-100 bg-blue-50">
          <View className="-rotate-45">
            <KeyRound size={20} color="#0052cc" />
          </View>
        </View>
        <Text className="mb-1 text-base font-bold text-slate-900">Xác nhận lời mời ký</Text>
        <Text className="mb-5 text-[13px] leading-normal text-slate-500">
          Dán mã trong lời mời hoặc mở liên kết được người quản lý tài liệu gửi cho bạn. Mã này chỉ dùng để yêu cầu OTP.
        </Text>

        <View className="mb-4">
          <Text className="mb-1.5 text-[13px] font-semibold text-slate-700">Mã lời mời</Text>
          <TextInput
            value={code}
            onChangeText={setCode}
            placeholder="Nhập mã lời mời ký..."
            placeholderTextColor="#94a3b8"
            autoCapitalize="none"
            autoCorrect={false}
            secureTextEntry
            className="h-12 rounded-xl border-2 border-brand bg-slate-50/50 px-3.5 font-mono text-sm tracking-wider text-slate-800"
          />
          <Text className="mt-2 text-[11px] leading-tight text-slate-500">
            Mã có từ 32 đến 256 ký tự và phân biệt chữ hoa, chữ thường.
          </Text>
        </View>

        <Pressable
          onPress={() => navigate('/signing/verify-otp')}
          className="h-12 flex-row items-center justify-center gap-2 rounded-xl bg-brand shadow-md shadow-blue-600/20 active:opacity-80">
          <View className="-rotate-45">
            <KeyRound size={16} color="#fff" />
          </View>
          <Text className="text-[15px] font-medium text-white">Yêu cầu OTP</Text>
        </Pressable>
      </View>
    </GuestShell>
  );
}
