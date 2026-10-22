import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import {
  Clock,
  Eye,
  EyeOff,
  FileText,
  Link2,
  LogIn,
  ShieldCheck,
} from 'lucide-react-native';

import { ApiError } from '@/lib/api/api-error';
import { login } from '@/lib/auth/auth-api';
import { useAuth } from '@/lib/auth/auth-context';
import { getAuthErrorMessage } from '@/lib/auth/auth-error-message';
import { loginSchema } from '@/lib/auth/schemas';
import { navigate, replace } from '@/lib/navigate';

const features = [
  {
    icon: Link2,
    title: 'Quy trình',
    text: 'Theo dõi hợp đồng & người ký',
  },
  {
    icon: Clock,
    title: 'Phiên bản',
    text: 'Lịch sử tài liệu & mã hash',
  },
  {
    icon: ShieldCheck,
    title: 'Ký kết tin cậy',
    text: 'Hỗ trợ nội bộ & OTP khách',
  },
];

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { startSession } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (isSubmitting) return;

    const parsed = loginSchema.safeParse({
      email,
      password,
    });

    if (!parsed.success) {
      Toast.show({
        type: 'error',
        text1:
          parsed.error.issues[0]?.message ??
          'Thông tin không hợp lệ.',
      });
      return;
    }

    const normalizedEmail = parsed.data.email.toLowerCase();

    setIsSubmitting(true);

    try {
      const response = await login({
        email: normalizedEmail,
        password: parsed.data.password,
      });

      await startSession(response);
      replace('/dashboard');
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.code === 'EMAIL_NOT_VERIFIED'
      ) {
        navigate(
          `/verify-email?email=${encodeURIComponent(normalizedEmail)}`,
        );
        return;
      }

      Toast.show({
        type: 'error',
        text1: getAuthErrorMessage(
          error,
          'Không thể đăng nhập. Vui lòng kiểm tra thông tin và thử lại.',
        ),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-[#071329]"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Background decoration */}
      <View className="absolute -left-32 -top-32 h-80 w-80 rounded-full bg-blue-600/10" />
      <View className="absolute -right-24 top-1/3 h-72 w-72 rounded-full bg-sky-500/10" />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingTop: insets.top + 12,
          paddingBottom: insets.bottom + 24,
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="px-5">
          {/* Brand */}
          <View className="mb-6 flex-row items-center gap-3">
            <View className="h-11 w-11 items-center justify-center rounded-xl bg-blue-600 shadow-lg shadow-blue-500/30">
              <FileText size={21} color="#fff" />
            </View>

            <View>
              <Text className="text-[18px] font-bold leading-tight tracking-tight text-white">
                ContractHub
              </Text>

              <Text className="text-[12px] font-medium text-blue-200/70">
                Hợp đồng điện tử
              </Text>
            </View>
          </View>

          {/* Introduction */}
          <View className="mb-6 gap-2">
            <View className="self-start rounded-full border border-blue-800/40 bg-blue-950/60 px-3 py-1">
              <Text className="text-[10.5px] font-semibold uppercase tracking-wider text-blue-400/90">
                Không gian hợp đồng số
              </Text>
            </View>

            <Text className="pt-1 text-[27px] font-bold leading-tight tracking-tight text-white">
              Mọi hợp đồng, một quy trình rõ ràng.
            </Text>

            <Text className="text-[13px] leading-5 text-slate-300">
              Tạo, quản lý phiên bản và theo dõi tiến trình ký tài liệu
              trong một không gian làm việc tập trung.
            </Text>
          </View>

          {/* Features */}
          <View className="mb-6 flex-row gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-3.5">
            {features.map(({ icon: Icon, title, text }, index) => (
              <View
                key={title}
                className={`flex-1 gap-1.5 ${index > 0
                    ? 'border-l border-white/10 pl-2.5'
                    : ''
                  }`}
              >
                <View className="h-7 w-7 items-center justify-center rounded-lg bg-blue-500/20">
                  <Icon size={15} color="#60a5fa" />
                </View>

                <Text className="text-[11px] font-semibold leading-tight text-white">
                  {title}
                </Text>

                <Text
                  numberOfLines={2}
                  className="text-[10px] leading-4 text-slate-400"
                >
                  {text}
                </Text>
              </View>
            ))}
          </View>

          {/* Login Card */}
          <View className="rounded-3xl bg-white p-6 shadow-xl">
            <View className="mb-5">
              <Text className="text-2xl font-bold tracking-tight text-slate-900">
                Đăng nhập
              </Text>

              <Text className="mt-1.5 text-sm leading-5 text-slate-500">
                Truy cập không gian hợp đồng và tiếp tục công việc
                của bạn.
              </Text>
            </View>

            <View className="gap-4">
              {/* Email */}
              <View>
                <Text className="mb-2 text-sm font-semibold text-slate-700">
                  Email
                </Text>

                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="name@example.com"
                  placeholderTextColor="#94a3b8"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  editable={!isSubmitting}
                  className="h-12 rounded-xl border border-slate-300 px-4 text-base text-slate-800"
                />
              </View>

              {/* Password */}
              <View>
                <Text className="mb-2 text-sm font-semibold text-slate-700">
                  Mật khẩu
                </Text>

                <View>
                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    placeholder="••••••••"
                    placeholderTextColor="#94a3b8"
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    editable={!isSubmitting}
                    className="h-12 rounded-xl border border-slate-300 py-2.5 pl-4 pr-12 text-base text-slate-800"
                  />

                  <Pressable
                    accessibilityLabel="Toggle password visibility"
                    onPress={() =>
                      setShowPassword((prev) => !prev)
                    }
                    className="absolute right-0 top-0 h-12 w-12 items-center justify-center"
                  >
                    {showPassword ? (
                      <EyeOff size={19} color="#94a3b8" />
                    ) : (
                      <Eye size={19} color="#94a3b8" />
                    )}
                  </Pressable>
                </View>
              </View>

              <Pressable disabled={isSubmitting} onPress={() => navigate('/forgot-password')}><Text className="text-right text-sm font-semibold text-blue-600">Quên mật khẩu?</Text></Pressable>
              {/* Login button */}
              <Pressable
                onPress={() => void handleSubmit()}
                disabled={isSubmitting}
                className={`mt-1 h-12 flex-row items-center justify-center gap-2 rounded-xl bg-blue-600 shadow-md shadow-blue-600/30 active:bg-blue-800 ${isSubmitting ? 'opacity-70' : ''
                  }`}
              >
                {isSubmitting ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <LogIn size={18} color="#fff" />
                )}

                <Text className="text-base font-semibold text-white">
                  {isSubmitting
                    ? 'Đang đăng nhập…'
                    : 'Đăng nhập'}
                </Text>
              </Pressable>
            </View>

            {/* Signup */}
            <View className="mt-5 flex-row flex-wrap items-center justify-center">
              <Text className="text-sm text-slate-500">
                Chưa có tài khoản?{' '}
              </Text>

              <Pressable onPress={() => navigate('/signup')}>
                <Text className="text-sm font-semibold text-blue-600">
                  Đăng ký
                </Text>
              </Pressable>
            </View>

            <View className="mt-3 items-center"><Pressable onPress={() => navigate('/guest-documents')}><Text className="text-sm font-semibold text-blue-600">Nhận PDF ký cuối dành cho khách</Text></Pressable></View>
            {/* Signing invitation */}
            <View className="mt-3 items-center"><Pressable onPress={() => navigate('/verify')}><Text className="text-sm font-semibold text-blue-600">Xác minh tài liệu bằng QR</Text></Pressable></View>
            <View className="mt-3 flex-row flex-wrap items-center justify-center">
              <Text className="text-sm text-slate-500">
                Có lời mời ký?{' '}
              </Text>

              <Pressable
                onPress={() => navigate('/signing/enter-code')}
              >
                <Text className="text-sm font-semibold text-blue-600">
                  Ký với lời mời
                </Text>
              </Pressable>
            </View>
          </View>

          <Text className="mt-5 text-center text-[11px] text-slate-500">
            ContractHub • Quản lý hợp đồng điện tử
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

