import React from 'react';
import { View, Text, TouchableOpacity, SafeAreaView, ScrollView, Image } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Mail, Phone, MapPin, Building2, Calendar, Edit, Trash2, FileText } from 'lucide-react-native';

export default function PartnerDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();

  const partner = {
    id,
    name: 'Công ty TNHH ABC',
    email: 'contact@abc.com',
    phone: '0901234567',
    address: '123 Đường ABC, Quận 1, TP.HCM',
    taxCode: '0123456789',
    representative: 'Nguyễn Văn A',
    position: 'Giám đốc',
    createdDate: '01/01/2024',
    totalContracts: 5,
    activeContracts: 2,
  };

  const recentContracts = [
    { id: '1', name: 'Hợp đồng mua bán', code: 'HD-001', date: '05/10/2024', status: 'Đang xử lý' },
    { id: '2', name: 'Hợp đồng dịch vụ', code: 'HD-002', date: '01/10/2024', status: 'Hoàn thành' },
  ];

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-4 border-b border-gray-200">
        <TouchableOpacity onPress={() => router.back()} className="p-2">
          <ArrowLeft size={24} color="#000" />
        </TouchableOpacity>
        <Text className="text-lg font-semibold">Chi tiết đối tác</Text>
        <TouchableOpacity className="p-2">
          <Edit size={24} color="#3B82F6" />
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1">
        {/* Partner Info Card */}
        <View className="bg-blue-50 mx-4 my-4 p-6 rounded-lg">
          <View className="items-center mb-4">
            <View className="w-20 h-20 bg-blue-600 rounded-full items-center justify-center mb-3">
              <Text className="text-2xl font-bold text-white">
                {partner.name.charAt(0)}
              </Text>
            </View>
            <Text className="text-xl font-bold text-center">{partner.name}</Text>
          </View>

          {/* Stats */}
          <View className="flex-row justify-around pt-4 border-t border-blue-200">
            <View className="items-center">
              <Text className="text-2xl font-bold text-blue-600">{partner.totalContracts}</Text>
              <Text className="text-sm text-gray-600">Tổng hợp đồng</Text>
            </View>
            <View className="items-center">
              <Text className="text-2xl font-bold text-green-600">{partner.activeContracts}</Text>
              <Text className="text-sm text-gray-600">Đang hoạt động</Text>
            </View>
          </View>
        </View>

        {/* Contact Information */}
        <View className="bg-white mx-4 mb-4 p-4 rounded-lg border border-gray-200">
          <Text className="text-base font-semibold mb-4">Thông tin liên hệ</Text>

          <View className="space-y-3">
            <View className="flex-row items-start py-2">
              <Mail size={20} color="#6B7280" />
              <View className="ml-3 flex-1">
                <Text className="text-sm text-gray-600 mb-1">Email</Text>
                <Text className="text-base">{partner.email}</Text>
              </View>
            </View>

            <View className="flex-row items-start py-2">
              <Phone size={20} color="#6B7280" />
              <View className="ml-3 flex-1">
                <Text className="text-sm text-gray-600 mb-1">Số điện thoại</Text>
                <Text className="text-base">{partner.phone}</Text>
              </View>
            </View>

            <View className="flex-row items-start py-2">
              <MapPin size={20} color="#6B7280" />
              <View className="ml-3 flex-1">
                <Text className="text-sm text-gray-600 mb-1">Địa chỉ</Text>
                <Text className="text-base">{partner.address}</Text>
              </View>
            </View>

            <View className="flex-row items-start py-2">
              <Building2 size={20} color="#6B7280" />
              <View className="ml-3 flex-1">
                <Text className="text-sm text-gray-600 mb-1">Mã số thuế</Text>
                <Text className="text-base">{partner.taxCode}</Text>
              </View>
            </View>

            <View className="flex-row items-start py-2">
              <Calendar size={20} color="#6B7280" />
              <View className="ml-3 flex-1">
                <Text className="text-sm text-gray-600 mb-1">Ngày tạo</Text>
                <Text className="text-base">{partner.createdDate}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Representative Information */}
        <View className="bg-white mx-4 mb-4 p-4 rounded-lg border border-gray-200">
          <Text className="text-base font-semibold mb-4">Người đại diện</Text>

          <View className="space-y-2">
            <View className="flex-row justify-between py-2">
              <Text className="text-sm text-gray-600">Họ và tên</Text>
              <Text className="text-base font-medium">{partner.representative}</Text>
            </View>

            <View className="flex-row justify-between py-2">
              <Text className="text-sm text-gray-600">Chức vụ</Text>
              <Text className="text-base font-medium">{partner.position}</Text>
            </View>
          </View>
        </View>

        {/* Recent Contracts */}
        <View className="bg-white mx-4 mb-4 p-4 rounded-lg border border-gray-200">
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-base font-semibold">Hợp đồng gần đây</Text>
            <TouchableOpacity>
              <Text className="text-sm text-blue-600 font-medium">Xem tất cả</Text>
            </TouchableOpacity>
          </View>

          {recentContracts.map((contract) => (
            <TouchableOpacity
              key={contract.id}
              onPress={() => router.push(`/contracts/${contract.id}`)}
              className="flex-row items-center p-3 mb-2 bg-gray-50 rounded-lg"
            >
              <View className="w-10 h-10 bg-blue-100 rounded items-center justify-center">
                <FileText size={20} color="#3B82F6" />
              </View>
              <View className="ml-3 flex-1">
                <Text className="text-sm font-medium">{contract.name}</Text>
                <Text className="text-xs text-gray-600">{contract.code} • {contract.date}</Text>
              </View>
              <View className={`px-2 py-1 rounded ${contract.status === 'Hoàn thành' ? 'bg-green-100' : 'bg-yellow-100'}`}>
                <Text className={`text-xs font-medium ${contract.status === 'Hoàn thành' ? 'text-green-700' : 'text-yellow-700'}`}>
                  {contract.status}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Action Buttons */}
        <View className="mx-4 mb-6 space-y-3">
          <TouchableOpacity className="bg-blue-600 py-4 rounded-lg">
            <Text className="text-white text-center font-semibold text-base">
              Tạo hợp đồng mới
            </Text>
          </TouchableOpacity>

          <TouchableOpacity className="border border-red-500 py-4 rounded-lg flex-row items-center justify-center">
            <Trash2 size={20} color="#EF4444" />
            <Text className="text-red-500 text-center font-semibold text-base ml-2">
              Xóa đối tác
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
