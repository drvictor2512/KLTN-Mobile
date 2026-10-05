import React, { useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ArrowLeft, Lock, Info } from 'lucide-react-native';
import Toast from 'react-native-toast-message';

export default function EnterInviteCode() {
  const [inviteCode, setInviteCode] = useState('');

  const handleSubmit = () => {
    if (!inviteCode || inviteCode.length < 6) {
      Toast.show({
        type: 'error',
        text1: 'Lỗi',
        text2: 'Vui lòng nhập mã lời mời hợp lệ',
      });
      return;
    }

    Toast.show({
      type: 'success',
      text1: 'Đang xác minh',
      text2: 'Đang kiểm tra mã lời mời...',
    });

    setTimeout(() => {
      router.push('/signing/verify-otp');
    }, 1500);
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="bg-white border-b border-gray-200">
        <View className="flex-row items-center px-4 py-4">
          <TouchableOpacity onPress={() => router.back()} className="mr-3">
            <ArrowLeft size={24} color="#1f2937" />
          </TouchableOpacity>
          <Text className="text-xl font-semibold text-gray-900">Nhập mã lời mời ký</Text>
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <View className="flex-1 px-4 py-6">
          <View className="items-center mb-8">
            <View className="bg-blue-100 w-20 h-20 rounded-full items-center justify-center mb-4">
              <Lock size={40} color="#2563eb" />
            </View>
            <Text className="text-2xl font-bold text-gray-900 mb-2">Mã lời mời ký</Text>
            <Text className="text-center text-gray-600 leading-6">
              Nhập mã lời mời ký mà bạn nhận được qua email hoặc tin nhắn
            </Text>
          </View>

          <View className="bg-blue-50 rounded-lg p-4 mb-6 border border-blue-200">
            <View className="flex-row items-start">
              <Info size={20} color="#1e40af" />
              <View className="flex-1 ml-3">
                <Text className="text-blue-900 font-medium mb-1">Làm sao để lấy mã?</Text>
                <Text className="text-blue-800 text-sm leading-5">
                  Mã lời mời ký được gửi qua email khi bạn được mời ký một tài liệu. Kiểm tra hộp thư đến hoặc spam.
                </Text>
              </View>
            </View>
          </View>

          <View className="mb-6">
            <Text className="text-sm font-medium text-gray-700 mb-2">
              Mã lời mời <Text className="text-red-500">*</Text>
            </Text>
            <TextInput
              className="bg-white border-2 border-gray-300 rounded-lg px-4 py-4 text-gray-900 text-lg font-semibold text-center tracking-widest"
              placeholder="XXXXXX"
              autoCapitalize="characters"
              value={inviteCode}
              onChangeText={(text) => setInviteCode(text.toUpperCase())}
              maxLength={12}
            />
            <Text className="text-xs text-gray-500 mt-2 text-center">
              Mã bao gồm 6-12 ký tự, không phân biệt chữ hoa/thường
            </Text>
          </View>

          <TouchableOpacity
            onPress={handleSubmit}
            disabled={!inviteCode || inviteCode.length < 6}
            className={`py-4 rounded-lg mb-4 ${
              inviteCode && inviteCode.length >= 6 ? 'bg-blue-600' : 'bg-gray-300'
            }`}
          >
            <Text className="text-white font-semibold text-center text-base">Xác nhận</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.back()}
            className="py-4 rounded-lg bg-gray-100"
          >
            <Text className="text-gray-700 font-semibold text-center text-base">Hủy</Text>
          </TouchableOpacity>

          <View className="mt-8 items-center">
            <Text className="text-gray-600 text-sm mb-2">Không nhận được mã?</Text>
            <TouchableOpacity>
              <Text className="text-blue-600 font-medium">Gửi lại mã lời mời</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
