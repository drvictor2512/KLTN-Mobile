import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ArrowLeft, FileText, Calendar, User, PenTool, CheckCircle2 } from 'lucide-react-native';
import Toast from 'react-native-toast-message';

export default function SignDocument() {
  const [signature, setSignature] = useState('');
  const [otp, setOtp] = useState('');

  const contract = {
    title: 'Hợp đồng cung cấp dịch vụ phần mềm',
    code: 'HD-2024-001',
    createdDate: '15/01/2024',
    parties: [
      { name: 'Công ty TNHH ABC', role: 'Bên A' },
      { name: 'Công ty TNHH XYZ', role: 'Bên B' },
    ],
    myRole: 'Bên B - Người đại diện',
  };

  const handleSign = () => {
    if (!signature || !otp) {
      Toast.show({
        type: 'error',
        text1: 'Lỗi',
        text2: 'Vui lòng điền đầy đủ thông tin',
      });
      return;
    }

    Toast.show({
      type: 'success',
      text1: 'Đang xử lý',
      text2: 'Đang xác minh chữ ký...',
    });

    setTimeout(() => {
      router.push('/signing/success');
    }, 1500);
  };

  const handleRequestOTP = () => {
    Toast.show({
      type: 'success',
      text1: 'Đã gửi',
      text2: 'Mã OTP đã được gửi đến email của bạn',
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="bg-white border-b border-gray-200">
        <View className="flex-row items-center px-4 py-4">
          <TouchableOpacity onPress={() => router.back()} className="mr-3">
            <ArrowLeft size={24} color="#1f2937" />
          </TouchableOpacity>
          <Text className="text-xl font-semibold text-gray-900">Ký tài liệu</Text>
        </View>
      </View>

      <ScrollView className="flex-1 px-4 py-4">
        <View className="bg-white rounded-lg p-4 border border-gray-200 mb-4">
          <View className="flex-row items-center mb-3">
            <FileText size={24} color="#2563eb" />
            <Text className="text-lg font-semibold text-gray-900 ml-2">Thông tin hợp đồng</Text>
          </View>

          <View className="border-t border-gray-200 pt-3">
            <View className="mb-3">
              <Text className="text-sm text-gray-600 mb-1">Tên hợp đồng</Text>
              <Text className="text-base font-medium text-gray-900">{contract.title}</Text>
            </View>

            <View className="mb-3">
              <View className="flex-row items-center mb-1">
                <FileText size={16} color="#6b7280" />
                <Text className="text-sm text-gray-600 ml-2">Mã hợp đồng: {contract.code}</Text>
              </View>
              <View className="flex-row items-center">
                <Calendar size={16} color="#6b7280" />
                <Text className="text-sm text-gray-600 ml-2">Ngày tạo: {contract.createdDate}</Text>
              </View>
            </View>

            <View className="bg-gray-50 rounded-lg p-3">
              <Text className="text-sm font-medium text-gray-700 mb-2">Các bên tham gia:</Text>
              {contract.parties.map((party, index) => (
                <View key={index} className="flex-row items-center mb-1">
                  <User size={14} color="#6b7280" />
                  <Text className="text-sm text-gray-700 ml-2">
                    {party.role}: {party.name}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        <View className="bg-blue-50 rounded-lg p-4 mb-4 border border-blue-200">
          <View className="flex-row items-start">
            <PenTool size={20} color="#1e40af" />
            <View className="flex-1 ml-3">
              <Text className="text-blue-900 font-medium mb-1">Vai trò của bạn</Text>
              <Text className="text-blue-800 text-sm">{contract.myRole}</Text>
            </View>
          </View>
        </View>

        <View className="bg-white rounded-lg p-4 border border-gray-200 mb-4">
          <Text className="text-base font-semibold text-gray-900 mb-4">Chữ ký điện tử</Text>

          <View className="mb-4">
            <Text className="text-sm font-medium text-gray-700 mb-2">
              Nhập họ tên để ký <Text className="text-red-500">*</Text>
            </Text>
            <TextInput
              className="bg-gray-50 border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
              placeholder="Nhập họ và tên của bạn"
              value={signature}
              onChangeText={setSignature}
            />
            <Text className="text-xs text-gray-500 mt-1">
              Chữ ký này sẽ được hiển thị trên hợp đồng
            </Text>
          </View>

          <View className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <Text className="text-xs text-blue-800 leading-5">
              Bằng cách ký tên, bạn xác nhận đã đọc và đồng ý với tất cả các điều khoản trong hợp đồng này.
            </Text>
          </View>
        </View>

        <View className="bg-white rounded-lg p-4 border border-gray-200 mb-4">
          <Text className="text-base font-semibold text-gray-900 mb-4">Xác thực OTP</Text>

          <View className="mb-4">
            <Text className="text-sm font-medium text-gray-700 mb-2">
              Mã OTP <Text className="text-red-500">*</Text>
            </Text>
            <View className="flex-row">
              <TextInput
                className="flex-1 bg-gray-50 border border-gray-300 rounded-lg px-4 py-3 text-gray-900 mr-2"
                placeholder="Nhập mã OTP"
                keyboardType="number-pad"
                maxLength={6}
                value={otp}
                onChangeText={setOtp}
              />
              <TouchableOpacity
                onPress={handleRequestOTP}
                className="bg-blue-50 border border-blue-300 px-4 py-3 rounded-lg justify-center"
              >
                <Text className="text-blue-600 font-medium">Gửi mã</Text>
              </TouchableOpacity>
            </View>
            <Text className="text-xs text-gray-500 mt-1">
              Mã OTP sẽ được gửi đến email đã đăng ký
            </Text>
          </View>
        </View>

        <View className="bg-green-50 rounded-lg p-4 mb-4 border border-green-200">
          <View className="flex-row items-start">
            <CheckCircle2 size={20} color="#15803d" />
            <View className="flex-1 ml-3">
              <Text className="text-green-900 font-medium mb-1">Lưu ý quan trọng</Text>
              <Text className="text-green-800 text-sm leading-5">
                Sau khi ký, hợp đồng sẽ có giá trị pháp lý. Vui lòng đọc kỹ trước khi thực hiện.
              </Text>
            </View>
          </View>
        </View>

        <TouchableOpacity
          onPress={handleSign}
          className="bg-blue-600 py-4 rounded-lg mb-4"
        >
          <Text className="text-white font-semibold text-center text-base">Xác nhận ký</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => router.back()}
          className="bg-gray-100 py-4 rounded-lg mb-6"
        >
          <Text className="text-gray-700 font-semibold text-center text-base">Hủy</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
