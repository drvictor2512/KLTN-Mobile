import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ArrowLeft, FileText, Clock, User, Download, Eye } from 'lucide-react-native';

interface Version {
  id: string;
  version: number;
  title: string;
  createdAt: string;
  createdBy: string;
  changes: string;
  fileSize: string;
  isCurrent: boolean;
}

export default function ContractVersions() {
  const versions: Version[] = [
    {
      id: '1',
      version: 3,
      title: 'Phiên bản hiện tại',
      createdAt: '15/01/2024 10:30',
      createdBy: 'Nguyễn Văn A',
      changes: 'Cập nhật điều khoản thanh toán theo yêu cầu khách hàng',
      fileSize: '2.3 MB',
      isCurrent: true,
    },
    {
      id: '2',
      version: 2,
      title: 'Bản nháp lần 2',
      createdAt: '14/01/2024 16:45',
      createdBy: 'Nguyễn Văn A',
      changes: 'Bổ sung phụ lục A và điều chỉnh thời hạn hợp đồng',
      fileSize: '2.1 MB',
      isCurrent: false,
    },
    {
      id: '3',
      version: 1,
      title: 'Bản nháp đầu tiên',
      createdAt: '12/01/2024 09:00',
      createdBy: 'Nguyễn Văn A',
      changes: 'Tạo hợp đồng ban đầu',
      fileSize: '1.8 MB',
      isCurrent: false,
    },
  ];

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="bg-white border-b border-gray-200">
        <View className="flex-row items-center px-4 py-4">
          <TouchableOpacity onPress={() => router.back()} className="mr-3">
            <ArrowLeft size={24} color="#1f2937" />
          </TouchableOpacity>
          <Text className="text-xl font-semibold text-gray-900">Phiên bản Hợp đồng</Text>
        </View>
      </View>

      <ScrollView className="flex-1 px-4 py-4">
        <View className="bg-blue-50 rounded-lg p-4 mb-4 border border-blue-200">
          <Text className="text-blue-900 text-sm leading-5">
            Xem lịch sử các phiên bản của hợp đồng. Bạn có thể khôi phục hoặc so sánh các phiên bản.
          </Text>
        </View>

        <View className="bg-white rounded-lg border border-gray-200">
          {versions.map((version, index) => (
            <View
              key={version.id}
              className={`p-4 ${index < versions.length - 1 ? 'border-b border-gray-200' : ''}`}
            >
              <View className="flex-row items-start justify-between mb-3">
                <View className="flex-1">
                  <View className="flex-row items-center mb-1">
                    <View
                      className={`px-3 py-1 rounded-full ${
                        version.isCurrent ? 'bg-green-100' : 'bg-gray-100'
                      }`}
                    >
                      <Text
                        className={`text-xs font-semibold ${
                          version.isCurrent ? 'text-green-700' : 'text-gray-600'
                        }`}
                      >
                        V{version.version}
                      </Text>
                    </View>
                    {version.isCurrent && (
                      <View className="bg-green-500 px-2 py-1 rounded ml-2">
                        <Text className="text-white text-xs font-medium">Hiện tại</Text>
                      </View>
                    )}
                  </View>
                  <Text className="text-base font-semibold text-gray-900 mt-2">
                    {version.title}
                  </Text>
                </View>
              </View>

              <View className="mb-3">
                <View className="flex-row items-center mb-2">
                  <Clock size={14} color="#6b7280" />
                  <Text className="text-sm text-gray-600 ml-2">{version.createdAt}</Text>
                </View>
                <View className="flex-row items-center mb-2">
                  <User size={14} color="#6b7280" />
                  <Text className="text-sm text-gray-600 ml-2">{version.createdBy}</Text>
                </View>
                <View className="flex-row items-center">
                  <FileText size={14} color="#6b7280" />
                  <Text className="text-sm text-gray-600 ml-2">{version.fileSize}</Text>
                </View>
              </View>

              <View className="bg-gray-50 rounded-lg p-3 mb-3">
                <Text className="text-sm text-gray-700 leading-5">{version.changes}</Text>
              </View>

              <View className="flex-row">
                <TouchableOpacity className="flex-1 bg-blue-50 py-3 rounded-lg flex-row items-center justify-center mr-2">
                  <Eye size={18} color="#2563eb" />
                  <Text className="text-blue-600 font-medium ml-2">Xem</Text>
                </TouchableOpacity>
                <TouchableOpacity className="flex-1 bg-gray-100 py-3 rounded-lg flex-row items-center justify-center ml-2">
                  <Download size={18} color="#4b5563" />
                  <Text className="text-gray-700 font-medium ml-2">Tải xuống</Text>
                </TouchableOpacity>
              </View>

              {!version.isCurrent && (
                <TouchableOpacity className="bg-green-50 py-3 rounded-lg mt-2">
                  <Text className="text-green-600 font-medium text-center">
                    Khôi phục phiên bản này
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
