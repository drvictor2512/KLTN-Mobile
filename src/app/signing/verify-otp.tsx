import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ArrowLeft, Shield, Mail } from 'lucide-react-native';
import Toast from 'react-native-toast-message';

export default function VerifyInviteOTP() {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    } else {
      setCanResend(true);
    }
  }, [timer]);

  const handleOtpChange = (value: string, index: number) => {
    if (value.length > 1) {
      value = value.slice(-1);
    }

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      const nextInput = index + 1;
    }
  };

  const handleVerify = () => {
    const otpCode = otp.join('');
    if (otpCode.length !== 6) {
      Toast.show({
        type: 'error',
        text1: 'Lỗi',
        text2: 'Vui lòng nhập đầy đủ mã OTP',
      });
      return;
    }

    Toast.show({
      type: 'success',
      text1: 'Xác minh thành công',
      text2: 'Đang chuyển đến màn hình ký tài liệu...',
    });

    setTimeout(() => {
      router.push('/signing/sign-document');
    }, 1500);
  };

  const handleResend = () => {
    if (!canResend) return;

    setTimer(60);
    setCanResend(false);
    setOtp(['', '', '', '', '', '']);

    Toast.show({
      type: 'success',
      text1: 'Đã gửi',
      text2: 'Mã OTP mới đã được gửi đến email của bạn',
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="bg-white border-b border-gray-200">
        <View className="flex-row items-center px-4 py-4">
          <TouchableOpacity onPress={() => router.back()} className="mr-3">
            <ArrowLeft size={24} color="#1f2937" />
          </TouchableOpacity>
          <Text className="text-xl font-semibold text-gray-900">Xác minh OTP</Text>
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <View className="flex-1 px-4 py-6">
          <View className="items-center mb-8">
            <View className="bg-green-100 w-20 h-20 rounded-full items-center justify-center mb-4">
              <Shield size={40} color="#16a34a" />
            </View>
            <Text className="text-2xl font-bold text-gray-900 mb-2">Xác minh OTP</Text>
            <Text className="text-center text-gray-600 leading-6 mb-2">
              Mã OTP đã được gửi đến email của bạn
            </Text>
            <View className="flex-row items-center bg-gray-100 px-4 py-2 rounded-lg">
              <Mail size={16} color="#6b7280" />
              <Text className="text-gray-700 ml-2 font-medium">user@example.com</Text>
            </View>
          </View>

          <View className="mb-8">
            <Text className="text-sm font-medium text-gray-700 mb-4 text-center">
              Nhập mã OTP (6 chữ số)
            </Text>
            <View className="flex-row justify-between px-2">
              {otp.map((digit, index) => (
                <TextInput
                  key={index}
                  className="bg-white border-2 border-gray-300 rounded-lg w-12 h-14 text-center text-xl font-bold text-gray-900"
                  maxLength={1}
                  keyboardType="number-pad"
                  value={digit}
                  onChangeText={(value) => handleOtpChange(value, index)}
                />
              ))}
            </View>
          </View>

          <View className="mb-6 items-center">
            {timer > 0 ? (
              <Text className="text-gray-600 text-sm">
                Gửi lại mã sau <Text className="font-semibold text-blue-600">{timer}s</Text>
              </Text>
            ) : (
              <TouchableOpacity onPress={handleResend}>
                <Text className="text-blue-600 font-medium">Gửi lại mã OTP</Text>
              </TouchableOpacity>
            )}
          </View>

          <TouchableOpacity
            onPress={handleVerify}
            disabled={otp.join('').length !== 6}
            className={`py-4 rounded-lg mb-4 ${
              otp.join('').length === 6 ? 'bg-blue-600' : 'bg-gray-300'
            }`}
          >
            <Text className="text-white font-semibold text-center text-base">Xác minh</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.back()}
            className="py-4 rounded-lg bg-gray-100"
          >
            <Text className="text-gray-700 font-semibold text-center text-base">Quay lại</Text>
          </TouchableOpacity>

          <View className="mt-8 bg-blue-50 rounded-lg p-4 border border-blue-200">
            <Text className="text-blue-900 text-sm leading-5 text-center">
              Nếu không nhận được mã, vui lòng kiểm tra hộp thư spam hoặc liên hệ hỗ trợ.
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
