import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Clock, Eye, EyeOff, FileText, Link2, LogIn, ShieldCheck } from 'lucide-react-native';

import { navigate, replace } from '@/lib/navigate';

const features = [
  { icon: Link2, title: 'Quy trình', text: 'Theo dõi hợp đồng & người ký' },
  { icon: Clock, title: 'Phiên bản', text: 'Lịch sử tài liệu & mã hash' },
  { icon: ShieldCheck, title: 'Ký kết tin cậy', text: 'Hỗ trợ nội bộ & OTP khách' },
];

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  return (
    <KeyboardAvoidingView className="flex-1 bg-[#071329]" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View className="absolute -left-32 -top-32 h-80 w-80 rounded-full bg-blue-600/10" />
      <View className="absolute -right-24 top-1/3 h-72 w-72 rounded-full bg-sky-500/10" />
      <ScrollView
        className="flex-1"
        contentContainerClassName="grow justify-between px-5 pt-2"
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 16 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View>
          <View className="mb-5 flex-row items-center gap-3">
            <View className="h-10 w-10 items-center justify-center rounded-xl bg-blue-600 shadow-lg shadow-blue-500/30">
              <FileText size={20} color="#fff" />
            </View>
            <View>
              <Text className="text-[17px] font-bold leading-tight tracking-tight text-white">ContractHub</Text>
              <Text className="text-[12px] font-medium text-blue-200/70">Hợp đồng điện tử</Text>
            </View>
          </View>

          <View className="mb-5 gap-1.5">
            <View className="self-start rounded-full border border-blue-800/40 bg-blue-950/60 px-2.5 py-0.5">
              <Text className="text-[10.5px] font-semibold uppercase tracking-wider text-blue-400/90">
                Không gian hợp đồng số
              </Text>
            </View>
            <Text className="pt-1 text-[23px] font-bold leading-tight tracking-tight text-white">
              Mọi hợp đồng, một quy trình rõ ràng.
            </Text>
            <Text className="text-[12.5px] leading-relaxed text-slate-300">
              Tạo, quản lý phiên bản và theo dõi tiến trình ký tài liệu trong một không gian làm việc tập trung.
            </Text>
          </View>

          <View className="mb-5 flex-row gap-2 rounded-xl border border-white/10 bg-white/5 px-2.5 py-3">
            {features.map(({ icon: Icon, title, text }, index) => (
              <View key={title} className={`flex-1 gap-1 ${index > 0 ? 'border-l border-white/10 pl-2.5' : ''}`}>
                <View className="h-6 w-6 items-center justify-center rounded-lg bg-blue-500/20">
                  <Icon size={14} color="#60a5fa" />
                </View>
                <Text className="text-[11px] font-semibold leading-none text-white">{title}</Text>
                <Text numberOfLines={2} className="text-[10px] leading-tight text-slate-400">
                  {text}
                </Text>
              </View>
            ))}
          </View>
        </View>

        <View>
          <View className="rounded-2xl bg-white p-5 shadow-xl">
            <View className="mb-4">
              <Text className="text-xl font-bold tracking-tight text-slate-900">Đăng nhập</Text>
              <Text className="mt-1 text-xs text-slate-500">
                Truy cập không gian hợp đồng và tiếp tục công việc của bạn.
              </Text>
            </View>

            <View className="gap-3.5">
              <View>
                <Text className="mb-1.5 text-xs font-semibold text-slate-700">Email</Text>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="name@example.com"
                  placeholderTextColor="#94a3b8"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  className="rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800"
                />
              </View>
              <View>
                <Text className="mb-1.5 text-xs font-semibold text-slate-700">Mật khẩu</Text>
                <View>
                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    placeholder="••••••••"
                    placeholderTextColor="#94a3b8"
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    className="rounded-lg border border-slate-300 py-2.5 pl-3.5 pr-10 text-sm text-slate-800"
                  />
                  <Pressable
                    accessibilityLabel="Toggle password visibility"
                    onPress={() => setShowPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-0 justify-center pr-3">
                    {showPassword ? <EyeOff size={16} color="#94a3b8" /> : <Eye size={16} color="#94a3b8" />}
                  </Pressable>
                </View>
              </View>
              <Pressable
                onPress={() => replace('/dashboard')}
                className="mt-2 h-11 flex-row items-center justify-center gap-2 rounded-lg bg-blue-600 shadow-md shadow-blue-600/30 active:bg-blue-800">
                <LogIn size={16} color="#fff" />
                <Text className="text-sm font-medium text-white">Đăng nhập</Text>
              </Pressable>
            </View>

            <View className="mt-4 flex-row flex-wrap items-center justify-center">
              <Text className="text-xs text-slate-500">Chưa có tài khoản? </Text>
              <Pressable onPress={() => navigate('/signup')}>
                <Text className="text-xs font-semibold text-blue-600">Đăng ký</Text>
              </Pressable>
            </View>
            <View className="mt-2 flex-row flex-wrap items-center justify-center">
              <Text className="text-xs text-slate-500">Có lời mời ký? </Text>
              <Pressable onPress={() => navigate('/signing/enter-code')}>
                <Text className="text-xs font-semibold text-blue-600">Ký với lời mời</Text>
              </Pressable>
            </View>
          </View>

          <Text className="mt-4 text-center text-[11px] text-slate-500">ContractHub • Quản lý hợp đồng điện tử</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
