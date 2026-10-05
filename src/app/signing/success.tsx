import React from 'react';
import { View, Text, TouchableOpacity, SafeAreaView, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { CheckCircle, Home, FileText } from 'lucide-react-native';

export default function SigningSuccessScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView className="flex-1" contentContainerClassName="flex-1">
        <View className="flex-1 px-6 py-8 justify-center items-center">
          {/* Success Icon */}
          <View className="items-center mb-8">
            <View className="w-24 h-24 bg-green-100 rounded-full items-center justify-center mb-6">
              <CheckCircle size={60} color="#10B981" />
            </View>
          </View>

          {/* Title */}
          <Text className="text-3xl font-bold text-center mb-3">
            Ký tài liệu thành công!
          </Text>

          {/* Description */}
          <Text className="text-base text-gray-600 text-center mb-8 px-4">
            Tài liệu đã được ký thành công. Bạn có thể xem chi tiết tài liệu hoặc quay về trang chủ.
          </Text>

          {/* Contract Info Card */}
          <View className="w-full bg-gray-50 p-4 rounded-lg mb-8">
            <View className="flex-row items-center mb-3">
              <FileText size={20} color="#3B82F6" />
              <Text className="text-base font-semibold ml-2">Thông tin tài liệu</Text>
            </View>

            <View className="space-y-2">
              <View className="flex-row justify-between py-2 border-b border-gray-200">
                <Text className="text-sm text-gray-600">Tên hợp đồng</Text>
                <Text className="text-sm font-medium">Hợp đồng mua bán</Text>
              </View>

              <View className="flex-row justify-between py-2 border-b border-gray-200">
                <Text className="text-sm text-gray-600">Mã hợp đồng</Text>
                <Text className="text-sm font-medium">HD-001</Text>
              </View>

              <View className="flex-row justify-between py-2 border-b border-gray-200">
                <Text className="text-sm text-gray-600">Thời gian ký</Text>
                <Text className="text-sm font-medium">12:30, 05/10/2024</Text>
              </View>

              <View className="flex-row justify-between py-2">
                <Text className="text-sm text-gray-600">Trạng thái</Text>
                <View className="bg-green-100 px-2 py-1 rounded">
                  <Text className="text-xs font-medium text-green-700">Đã ký</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Additional Info */}
          <View className="w-full bg-blue-50 p-4 rounded-lg mb-8">
            <Text className="text-sm text-gray-700 text-center">
              Bản sao tài liệu đã được gửi đến email của bạn. Vui lòng kiểm tra hộp thư để tải về.
            </Text>
          </View>

          {/* Action Buttons */}
          <View className="w-full space-y-3">
            <TouchableOpacity
              onPress={() => router.push('/contracts/1')}
              className="bg-blue-600 py-4 rounded-lg"
            >
              <Text className="text-white text-center font-semibold text-base">
                Xem chi tiết hợp đồng
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push('/(tabs)/dashboard')}
              className="border border-gray-300 py-4 rounded-lg flex-row items-center justify-center"
            >
              <Home size={20} color="#374151" />
              <Text className="text-gray-700 text-center font-semibold text-base ml-2">
                Về trang chủ
              </Text>
            </TouchableOpacity>
          </View>

          {/* Help Text */}
          <View className="mt-8">
            <Text className="text-xs text-gray-500 text-center">
              Nếu có vấn đề hoặc cần hỗ trợ, vui lòng liên hệ bộ phận CSKH
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
