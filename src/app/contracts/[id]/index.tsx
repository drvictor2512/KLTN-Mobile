import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, FileText, Calendar, Clock, Users, Download, Share2, Edit, Trash2, Eye } from 'lucide-react-native';

export default function ContractDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const contract = {
    id: id as string,
    name: 'Hợp đồng cung cấp dịch vụ phần mềm',
    code: 'HD-2024-001',
    status: 'pending',
    createdDate: '15/03/2024',
    expiryDate: '15/03/2025',
    value: '500,000,000 VNĐ',
    description: 'Hợp đồng cung cấp dịch vụ phát triển và bảo trì hệ thống phần mềm quản lý nội bộ công ty.',
    partner: {
      name: 'Công ty TNHH Công nghệ ABC',
      representative: 'Nguyễn Văn A',
      email: 'contact@abc.com',
      phone: '0901234567',
    },
    signers: [
      { id: '1', name: 'Nguyễn Văn A', role: 'Giám đốc', status: 'signed' },
      { id: '2', name: 'Trần Thị B', role: 'Kế toán trưởng', status: 'pending' },
      { id: '3', name: 'Lê Văn C', role: 'Trưởng phòng Pháp chế', status: 'pending' },
    ],
    versions: [
      { version: '1.0', date: '15/03/2024', author: 'Nguyễn Văn A' },
    ],
    appendices: [
      { id: '1', name: 'Phụ lục 1 - Bảng giá dịch vụ', date: '15/03/2024' },
      { id: '2', name: 'Phụ lục 2 - Điều khoản bảo mật', date: '15/03/2024' },
    ],
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-gray-100 text-gray-700';
      case 'pending': return 'bg-yellow-100 text-yellow-700';
      case 'signed': return 'bg-green-100 text-green-700';
      case 'completed': return 'bg-blue-100 text-blue-700';
      case 'rejected': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'draft': return 'Nháp';
      case 'pending': return 'Chờ ký';
      case 'signed': return 'Đã ký';
      case 'completed': return 'Hoàn thành';
      case 'rejected': return 'Từ chối';
      default: return status;
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-gray-200">
        <TouchableOpacity onPress={() => router.back()} className="p-2 -ml-2">
          <ArrowLeft size={24} color="#1f2937" />
        </TouchableOpacity>
        <Text className="text-lg font-semibold text-gray-900 flex-1 text-center">Chi tiết Hợp đồng</Text>
        <View className="w-8" />
      </View>

      <ScrollView className="flex-1">
        <View className="p-4">
          <View className="bg-white rounded-xl border border-gray-200 p-4 mb-4">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-xl font-bold text-gray-900 flex-1">{contract.name}</Text>
            </View>
            <View className="flex-row items-center mb-2">
              <Text className="text-sm text-gray-500">Mã hợp đồng: </Text>
              <Text className="text-sm font-medium text-gray-900">{contract.code}</Text>
            </View>
            <View className={`self-start px-3 py-1 rounded-full ${getStatusColor(contract.status)}`}>
              <Text className={`text-sm font-medium ${getStatusColor(contract.status)}`}>
                {getStatusText(contract.status)}
              </Text>
            </View>
          </View>

          <View className="bg-white rounded-xl border border-gray-200 p-4 mb-4">
            <Text className="text-base font-semibold text-gray-900 mb-3">Thông tin chung</Text>
            <View className="space-y-3">
              <View className="flex-row">
                <View className="flex-row items-center flex-1">
                  <Calendar size={16} color="#6b7280" />
                  <Text className="text-sm text-gray-500 ml-2">Ngày tạo</Text>
                </View>
                <Text className="text-sm font-medium text-gray-900">{contract.createdDate}</Text>
              </View>
              <View className="flex-row">
                <View className="flex-row items-center flex-1">
                  <Clock size={16} color="#6b7280" />
                  <Text className="text-sm text-gray-500 ml-2">Ngày hết hạn</Text>
                </View>
                <Text className="text-sm font-medium text-gray-900">{contract.expiryDate}</Text>
              </View>
              <View className="flex-row">
                <View className="flex-row items-center flex-1">
                  <FileText size={16} color="#6b7280" />
                  <Text className="text-sm text-gray-500 ml-2">Giá trị hợp đồng</Text>
                </View>
                <Text className="text-sm font-medium text-blue-600">{contract.value}</Text>
              </View>
            </View>
          </View>

          <View className="bg-white rounded-xl border border-gray-200 p-4 mb-4">
            <Text className="text-base font-semibold text-gray-900 mb-2">Mô tả</Text>
            <Text className="text-sm text-gray-600 leading-5">{contract.description}</Text>
          </View>

          <View className="bg-white rounded-xl border border-gray-200 p-4 mb-4">
            <Text className="text-base font-semibold text-gray-900 mb-3">Đối tác</Text>
            <View className="space-y-2">
              <View>
                <Text className="text-sm text-gray-500">Tên đối tác</Text>
                <Text className="text-sm font-medium text-gray-900 mt-1">{contract.partner.name}</Text>
              </View>
              <View>
                <Text className="text-sm text-gray-500">Người đại diện</Text>
                <Text className="text-sm font-medium text-gray-900 mt-1">{contract.partner.representative}</Text>
              </View>
              <View className="flex-row space-x-4">
                <View className="flex-1">
                  <Text className="text-sm text-gray-500">Email</Text>
                  <Text className="text-sm font-medium text-gray-900 mt-1">{contract.partner.email}</Text>
                </View>
                <View className="flex-1">
                  <Text className="text-sm text-gray-500">Điện thoại</Text>
                  <Text className="text-sm font-medium text-gray-900 mt-1">{contract.partner.phone}</Text>
                </View>
              </View>
            </View>
          </View>

          <View className="bg-white rounded-xl border border-gray-200 p-4 mb-4">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-base font-semibold text-gray-900">Người ký ({contract.signers.length})</Text>
              <TouchableOpacity
                onPress={() => router.push(`/contracts/${id}/signers` as any)}
                className="px-3 py-1.5 bg-blue-600 rounded-lg"
              >
                <Text className="text-sm font-medium text-white">Quản lý</Text>
              </TouchableOpacity>
            </View>
            {contract.signers.map((signer) => (
              <View key={signer.id} className="flex-row items-center py-2 border-t border-gray-100 first:border-t-0">
                <View className="w-10 h-10 rounded-full bg-blue-100 items-center justify-center mr-3">
                  <Text className="text-base font-semibold text-blue-600">{signer.name.charAt(0)}</Text>
                </View>
                <View className="flex-1">
                  <Text className="text-sm font-medium text-gray-900">{signer.name}</Text>
                  <Text className="text-xs text-gray-500">{signer.role}</Text>
                </View>
                <View className={`px-2 py-1 rounded ${signer.status === 'signed' ? 'bg-green-100' : 'bg-yellow-100'}`}>
                  <Text className={`text-xs font-medium ${signer.status === 'signed' ? 'text-green-700' : 'text-yellow-700'}`}>
                    {signer.status === 'signed' ? 'Đã ký' : 'Chờ ký'}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          <View className="bg-white rounded-xl border border-gray-200 p-4 mb-4">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-base font-semibold text-gray-900">Phiên bản ({contract.versions.length})</Text>
              <TouchableOpacity
                onPress={() => router.push(`/contracts/${id}/versions` as any)}
                className="px-3 py-1.5 border border-gray-300 rounded-lg"
              >
                <Text className="text-sm font-medium text-gray-700">Xem tất cả</Text>
              </TouchableOpacity>
            </View>
            {contract.versions.map((version, index) => (
              <View key={index} className="flex-row items-center py-2 border-t border-gray-100 first:border-t-0">
                <View className="flex-1">
                  <Text className="text-sm font-medium text-gray-900">Phiên bản {version.version}</Text>
                  <Text className="text-xs text-gray-500">{version.date} - {version.author}</Text>
                </View>
                <TouchableOpacity>
                  <Eye size={20} color="#3b82f6" />
                </TouchableOpacity>
              </View>
            ))}
          </View>

          <View className="bg-white rounded-xl border border-gray-200 p-4 mb-4">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-base font-semibold text-gray-900">Phụ lục ({contract.appendices.length})</Text>
              <TouchableOpacity
                onPress={() => router.push(`/contracts/${id}/appendix` as any)}
                className="px-3 py-1.5 border border-gray-300 rounded-lg"
              >
                <Text className="text-sm font-medium text-gray-700">Xem tất cả</Text>
              </TouchableOpacity>
            </View>
            {contract.appendices.map((appendix) => (
              <View key={appendix.id} className="flex-row items-center py-2 border-t border-gray-100 first:border-t-0">
                <FileText size={16} color="#6b7280" className="mr-2" />
                <View className="flex-1 ml-2">
                  <Text className="text-sm font-medium text-gray-900">{appendix.name}</Text>
                  <Text className="text-xs text-gray-500">{appendix.date}</Text>
                </View>
                <TouchableOpacity>
                  <Download size={20} color="#3b82f6" />
                </TouchableOpacity>
              </View>
            ))}
          </View>

          <View className="flex-row space-x-3 mb-6">
            <TouchableOpacity className="flex-1 flex-row items-center justify-center py-3 bg-blue-600 rounded-xl">
              <Eye size={20} color="white" />
              <Text className="text-base font-semibold text-white ml-2">Xem hợp đồng</Text>
            </TouchableOpacity>
            <TouchableOpacity className="flex-row items-center justify-center px-4 py-3 border border-gray-300 rounded-xl">
              <Share2 size={20} color="#374151" />
            </TouchableOpacity>
          </View>

          <View className="flex-row space-x-3 mb-4">
            <TouchableOpacity className="flex-1 flex-row items-center justify-center py-3 border border-blue-600 rounded-xl">
              <Edit size={20} color="#2563eb" />
              <Text className="text-base font-semibold text-blue-600 ml-2">Chỉnh sửa</Text>
            </TouchableOpacity>
            <TouchableOpacity className="flex-1 flex-row items-center justify-center py-3 border border-red-600 rounded-xl">
              <Trash2 size={20} color="#dc2626" />
              <Text className="text-base font-semibold text-red-600 ml-2">Xóa</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
