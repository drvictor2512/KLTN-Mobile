import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, SafeAreaView, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, Mail } from 'lucide-react-native';

export default function VerifyEmailOTPScreen() {
  const router = useRouter();
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [email] = useState('user@example.com');

  const handleOtpChange = (value: string, index: number) => {
    if (value.length > 1) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
  };

  const handleVerify = () => {
    router.push('/signing/sign-document');
  };

  const handleResend = () => {
    console.log('Resend OTP');
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView className="flex-1">
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-4 border-b border-gray-200">
          <TouchableOpacity onPress={() => router.back()} className="p-2">
            <ArrowLeft size={24} color="#000" />
          </TouchableOpacity>
          <Text className="text-lg font-semibold">Xác minh Email OTP</Text>
          <View className="w-10" />
        </View>

        <View className="px-6 py-8">
          {/* Icon */}
          <View className="items-center mb-6">
            <View className="w-20 h-20 bg-blue-100 rounded-full items-center justify-center mb-4">
              <Mail size={40} color="#3B82F6" />
            </View>
          </View>

          {/* Title */}
          <Text className="text-2xl font-bold text-center mb-2">
            Xác minh Email
          </Text>

          {/* Description */}
          <Text className="text-base text-gray-600 text-center mb-8">
            Mã xác minh đã được gửi đến email {email}. Vui lòng kiểm tra hộp thư và nhập mã OTP.
          </Text>

          {/* OTP Input */}
          <View className="mb-6">
            <Text className="text-sm font-medium text-gray-700 mb-3">
              Nhập mã OTP
            </Text>
            <View className="flex-row justify-between">
              {otp.map((digit, index) => (
                <TextInput
                  key={index}
                  value={digit}
                  onChangeText={(value) => handleOtpChange(value, index)}
                  keyboardType="number-pad"
                  maxLength={1}
                  className="w-12 h-14 border border-gray-300 rounded-lg text-center text-xl font-semibold"
                />
              ))}
            </View>
          </View>

          {/* Timer */}
          <Text className="text-sm text-gray-600 text-center mb-6">
            Mã có hiệu lực trong <Text className="font-semibold text-blue-600">05:00</Text>
          </Text>

          {/* Resend */}
          <TouchableOpacity onPress={handleResend} className="mb-6">
            <Text className="text-sm text-blue-600 text-center font-medium">
              Không nhận được mã? Gửi lại
            </Text>
          </TouchableOpacity>

          {/* Verify Button */}
          <TouchableOpacity
            onPress={handleVerify}
            className="bg-blue-600 py-4 rounded-lg mb-4"
          >
            <Text className="text-white text-center font-semibold text-base">
              Xác minh
            </Text>
          </TouchableOpacity>

          {/* Cancel Button */}
          <TouchableOpacity
            onPress={() => router.back()}
            className="border border-gray-300 py-4 rounded-lg"
          >
            <Text className="text-gray-700 text-center font-semibold text-base">
              Hủy
            </Text>
          </TouchableOpacity>

          {/* Help Text */}
          <View className="mt-8 bg-blue-50 p-4 rounded-lg">
            <Text className="text-sm text-gray-700">
              <Text className="font-semibold">Lưu ý:</Text> Nếu không nhận được email, vui lòng kiểm tra thư mục spam hoặc liên hệ bộ phận hỗ trợ.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
