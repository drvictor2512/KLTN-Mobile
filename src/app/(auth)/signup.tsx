import React, { useState } from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ArrowLeft, Building2, Mail, Lock, User } from 'lucide-react-native';

export default function SignupScreen() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView className="flex-1" contentContainerClassName="pb-8">
        <View className="flex-row items-center border-b border-slate-100 px-5 py-4">
          <TouchableOpacity className="mr-3 rounded-full p-1" onPress={() => router.back()}>
            <ArrowLeft size={24} color="#0F172A" />
          </TouchableOpacity>
          <Text className="text-xl font-bold text-slate-900">Đăng ký</Text>
        </View>

        <View className="px-5 pt-8">
          <Text className="text-3xl font-bold text-slate-900">Tạo tài khoản</Text>
          <Text className="mt-2 text-sm leading-5 text-slate-500">
            Tạo tài khoản ContractHub để quản lý hợp đồng điện tử của bạn.
          </Text>

          <View className="mt-7">
            <Text className="mb-2 text-sm font-semibold text-slate-800">Họ và tên</Text>
            <View className="flex-row items-center rounded-lg border border-slate-200 bg-white px-3">
              <User size={18} color="#64748B" />
              <TextInput className="flex-1 px-3 py-3 text-base" placeholder="Nhập họ và tên" value={fullName} onChangeText={setFullName} />
            </View>
          </View>

          <View className="mt-4">
            <Text className="mb-2 text-sm font-semibold text-slate-800">Email</Text>
            <View className="flex-row items-center rounded-lg border border-slate-200 bg-white px-3">
              <Mail size={18} color="#64748B" />
              <TextInput className="flex-1 px-3 py-3 text-base" placeholder="Nhập email của bạn" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
            </View>
          </View>

          <View className="mt-4">
            <Text className="mb-2 text-sm font-semibold text-slate-800">Công ty</Text>
            <View className="flex-row items-center rounded-lg border border-slate-200 bg-white px-3">
              <Building2 size={18} color="#64748B" />
              <TextInput className="flex-1 px-3 py-3 text-base" placeholder="Nhập tên công ty" value={company} onChangeText={setCompany} />
            </View>
          </View>

          <View className="mt-4">
            <Text className="mb-2 text-sm font-semibold text-slate-800">Mật khẩu</Text>
            <View className="flex-row items-center rounded-lg border border-slate-200 bg-white px-3">
              <Lock size={18} color="#64748B" />
              <TextInput className="flex-1 px-3 py-3 text-base" placeholder="Tạo mật khẩu" value={password} onChangeText={setPassword} secureTextEntry />
            </View>
          </View>

          <View className="mt-4">
            <Text className="mb-2 text-sm font-semibold text-slate-800">Xác nhận mật khẩu</Text>
            <View className="flex-row items-center rounded-lg border border-slate-200 bg-white px-3">
              <Lock size={18} color="#64748B" />
              <TextInput className="flex-1 px-3 py-3 text-base" placeholder="Nhập lại mật khẩu" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry />
            </View>
          </View>

          <TouchableOpacity className="mt-6 items-center rounded-lg bg-blue-600 py-3.5" onPress={() => router.replace('/(auth)/verify-email')}>
            <Text className="text-base font-semibold text-white">Đăng ký</Text>
          </TouchableOpacity>

          <View className="mt-5 flex-row justify-center">
            <Text className="text-sm text-slate-500">Đã có tài khoản? </Text>
            <TouchableOpacity onPress={() => router.replace('/(auth)/login')}>
              <Text className="text-sm font-semibold text-blue-600">Đăng nhập</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
