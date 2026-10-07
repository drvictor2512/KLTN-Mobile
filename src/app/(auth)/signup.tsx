import { useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Toast from 'react-native-toast-message';
import {
  ArrowLeft,
  Building2,
  Mail,
  Lock,
  User,
} from 'lucide-react-native';

import { register } from '@/lib/auth/auth-api';
import { getAuthErrorMessage } from '@/lib/auth/auth-error-message';
import { registerSchema } from '@/lib/auth/schemas';

export default function SignupScreen() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');

  // Not part of the registration API payload.
  const [company, setCompany] = useState('');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (isSubmitting) return;

    const parsed = registerSchema.safeParse({
      fullName,
      email,
      phone: '',
      password,
      confirmPassword,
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
      const response = await register({
        fullName: parsed.data.fullName,
        email: normalizedEmail,
        password: parsed.data.password,
      });

      Toast.show({
        type: 'success',
        text1: response.message,
      });

      router.replace(
        `/verify-email?email=${encodeURIComponent(
          normalizedEmail,
        )}&expiresAt=${encodeURIComponent(
          response.expiresAt,
        )}&resendAvailableAt=${encodeURIComponent(
          response.resendAvailableAt,
        )}`,
      );
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: getAuthErrorMessage(
          error,
          'Không thể tạo tài khoản. Vui lòng kiểm tra thông tin và thử lại.',
        ),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView
        className="flex-1"
        contentContainerClassName="pb-10"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="flex-row items-center border-b border-slate-100 px-5 py-4">
          <TouchableOpacity
            className="mr-3 h-9 w-9 items-center justify-center rounded-full bg-slate-50"
            onPress={() => router.back()}
          >
            <ArrowLeft size={22} color="#0F172A" />
          </TouchableOpacity>

          <Text className="text-xl font-bold text-slate-900">
            Đăng ký
          </Text>
        </View>

        <View className="px-5 pt-6">
          {/* Title */}
          <Text className="text-[30px] font-bold tracking-tight text-slate-900">
            Tạo tài khoản
          </Text>

          <Text className="mt-2 text-sm leading-5 text-slate-500">
            Tạo tài khoản ContractHub để quản lý hợp đồng điện tử
            của bạn.
          </Text>

          <View className="mt-7">
            {/* Full name */}
            <Text className="mb-2 text-sm font-semibold text-slate-800">
              Họ và tên
            </Text>

            <View className="flex-row items-center rounded-xl border border-slate-200 bg-white px-3">
              <User size={18} color="#64748B" />

              <TextInput
                className="flex-1 px-3 py-3.5 text-base text-slate-900"
                placeholder="Nhập họ và tên"
                placeholderTextColor="#94a3b8"
                value={fullName}
                onChangeText={setFullName}
                editable={!isSubmitting}
              />
            </View>
          </View>

          {/* Email */}
          <View className="mt-4">
            <Text className="mb-2 text-sm font-semibold text-slate-800">
              Email
            </Text>

            <View className="flex-row items-center rounded-xl border border-slate-200 bg-white px-3">
              <Mail size={18} color="#64748B" />

              <TextInput
                className="flex-1 px-3 py-3.5 text-base text-slate-900"
                placeholder="Nhập email của bạn"
                placeholderTextColor="#94a3b8"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                editable={!isSubmitting}
              />
            </View>
          </View>

          {/* Company */}
          <View className="mt-4">
            <Text className="mb-2 text-sm font-semibold text-slate-800">
              Công ty
            </Text>

            <View className="flex-row items-center rounded-xl border border-slate-200 bg-white px-3">
              <Building2 size={18} color="#64748B" />

              <TextInput
                className="flex-1 px-3 py-3.5 text-base text-slate-900"
                placeholder="Nhập tên công ty"
                placeholderTextColor="#94a3b8"
                value={company}
                onChangeText={setCompany}
                editable={!isSubmitting}
              />
            </View>
          </View>

          {/* Password */}
          <View className="mt-4">
            <Text className="mb-2 text-sm font-semibold text-slate-800">
              Mật khẩu
            </Text>

            <View className="flex-row items-center rounded-xl border border-slate-200 bg-white px-3">
              <Lock size={18} color="#64748B" />

              <TextInput
                className="flex-1 px-3 py-3.5 text-base text-slate-900"
                placeholder="Tạo mật khẩu"
                placeholderTextColor="#94a3b8"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                editable={!isSubmitting}
              />
            </View>
          </View>

          {/* Confirm password */}
          <View className="mt-4">
            <Text className="mb-2 text-sm font-semibold text-slate-800">
              Xác nhận mật khẩu
            </Text>

            <View className="flex-row items-center rounded-xl border border-slate-200 bg-white px-3">
              <Lock size={18} color="#64748B" />

              <TextInput
                className="flex-1 px-3 py-3.5 text-base text-slate-900"
                placeholder="Nhập lại mật khẩu"
                placeholderTextColor="#94a3b8"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
                editable={!isSubmitting}
              />
            </View>
          </View>

          {/* Register button */}
          <TouchableOpacity
            className="mt-7 h-12 flex-row items-center justify-center gap-2 rounded-xl bg-blue-600 px-4"
            disabled={isSubmitting}
            style={
              isSubmitting
                ? {
                  opacity: 0.7,
                }
                : undefined
            }
            onPress={() => void handleSubmit()}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : null}

            <Text className="text-base font-semibold text-white">
              {isSubmitting
                ? 'Đang tạo tài khoản…'
                : 'Đăng ký'}
            </Text>
          </TouchableOpacity>

          {/* Login link */}
          <View className="mt-5 flex-row justify-center">
            <Text className="text-sm text-slate-500">
              Đã có tài khoản?{' '}
            </Text>

            <TouchableOpacity
              onPress={() => router.replace('/(auth)/login')}
            >
              <Text className="text-sm font-semibold text-blue-600">
                Đăng nhập
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}