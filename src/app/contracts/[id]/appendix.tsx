import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ArrowLeft, Plus, FileText, Calendar, User, X, Trash2, Edit2, Download } from 'lucide-react-native';

interface Appendix {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  createdBy: string;
  fileSize: string;
}

export default function ContractAppendix() {
  const [appendices, setAppendices] = useState<Appendix[]>([
    {
      id: '1',
      title: 'Phụ lục A - Bảng giá dịch vụ',
      description: 'Bảng giá chi tiết các dịch vụ được cung cấp theo hợp đồng',
      createdAt: '15/01/2024',
      createdBy: 'Nguyễn Văn A',
      fileSize: '1.2 MB',
    },
    {
      id: '2',
      title: 'Phụ lục B - Điều khoản bảo mật',
      description: 'Các điều khoản bảo mật thông tin và dữ liệu khách hàng',
      createdAt: '15/01/2024',
      createdBy: 'Nguyễn Văn A',
      fileSize: '850 KB',
    },
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newAppendix, setNewAppendix] = useState({
    title: '',
    description: '',
  });

  const handleAddAppendix = () => {
    if (newAppendix.title) {
      const appendix: Appendix = {
        id: Date.now().toString(),
        title: newAppendix.title,
        description: newAppendix.description,
        createdAt: new Date().toLocaleDateString('vi-VN'),
        createdBy: 'Người dùng',
        fileSize: '0 KB',
      };
      setAppendices([...appendices, appendix]);
      setNewAppendix({ title: '', description: '' });
      setShowAddModal(false);
    }
  };

  const handleDeleteAppendix = (id: string) => {
    setAppendices(appendices.filter((a) => a.id !== id));
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="bg-white border-b border-gray-200">
        <View className="flex-row items-center justify-between px-4 py-4">
          <View className="flex-row items-center flex-1">
            <TouchableOpacity onPress={() => router.back()} className="mr-3">
              <ArrowLeft size={24} color="#1f2937" />
            </TouchableOpacity>
            <Text className="text-xl font-semibold text-gray-900">Phụ lục Hợp đồng</Text>
          </View>
          <TouchableOpacity
            onPress={() => setShowAddModal(true)}
            className="bg-blue-600 px-4 py-2 rounded-lg flex-row items-center"
          >
            <Plus size={20} color="#fff" />
            <Text className="text-white font-medium ml-1">Thêm</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView className="flex-1 px-4 py-4">
        <View className="bg-blue-50 rounded-lg p-4 mb-4 border border-blue-200">
          <Text className="text-blue-900 text-sm leading-5">
            Phụ lục bổ sung các thông tin chi tiết cho hợp đồng chính. Thêm phụ lục để làm rõ các điều khoản.
          </Text>
        </View>

        <View className="bg-white rounded-lg border border-gray-200">
          {appendices.map((appendix, index) => (
            <View
              key={appendix.id}
              className={`p-4 ${index < appendices.length - 1 ? 'border-b border-gray-200' : ''}`}
            >
              <View className="flex-row items-start justify-between mb-3">
                <View className="flex-1">
                  <View className="flex-row items-center mb-2">
                    <FileText size={20} color="#2563eb" />
                    <Text className="text-base font-semibold text-gray-900 ml-2 flex-1">
                      {appendix.title}
                    </Text>
                  </View>
                  {appendix.description && (
                    <Text className="text-sm text-gray-600 leading-5 mb-3">
                      {appendix.description}
                    </Text>
                  )}
                </View>
                <View className="flex-row items-center ml-2">
                  <TouchableOpacity className="mr-2 p-2">
                    <Edit2 size={18} color="#6b7280" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleDeleteAppendix(appendix.id)}
                    className="p-2"
                  >
                    <Trash2 size={18} color="#ef4444" />
                  </TouchableOpacity>
                </View>
              </View>

              <View className="mb-3">
                <View className="flex-row items-center mb-1">
                  <Calendar size={14} color="#6b7280" />
                  <Text className="text-sm text-gray-600 ml-2">{appendix.createdAt}</Text>
                </View>
                <View className="flex-row items-center mb-1">
                  <User size={14} color="#6b7280" />
                  <Text className="text-sm text-gray-600 ml-2">{appendix.createdBy}</Text>
                </View>
                <View className="flex-row items-center">
                  <FileText size={14} color="#6b7280" />
                  <Text className="text-sm text-gray-600 ml-2">{appendix.fileSize}</Text>
                </View>
              </View>

              <View className="flex-row">
                <TouchableOpacity className="flex-1 bg-blue-50 py-3 rounded-lg flex-row items-center justify-center mr-2">
                  <FileText size={18} color="#2563eb" />
                  <Text className="text-blue-600 font-medium ml-2">Xem chi tiết</Text>
                </TouchableOpacity>
                <TouchableOpacity className="flex-1 bg-gray-100 py-3 rounded-lg flex-row items-center justify-center ml-2">
                  <Download size={18} color="#4b5563" />
                  <Text className="text-gray-700 font-medium ml-2">Tải xuống</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        {appendices.length === 0 && (
          <View className="bg-white rounded-lg p-8 items-center border border-gray-200">
            <FileText size={48} color="#d1d5db" />
            <Text className="text-gray-500 mt-3 text-center">Chưa có phụ lục nào</Text>
            <Text className="text-gray-400 text-sm text-center mt-1">
              Nhấn nút "Thêm" để thêm phụ lục
            </Text>
          </View>
        )}
      </ScrollView>

      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAddModal(false)}
      >
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6">
            <View className="flex-row items-center justify-between mb-6">
              <Text className="text-xl font-semibold text-gray-900">Thêm phụ lục</Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <X size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>

            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">
                Tiêu đề <Text className="text-red-500">*</Text>
              </Text>
              <TextInput
                className="bg-gray-50 border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                placeholder="Ví dụ: Phụ lục A - Bảng giá"
                value={newAppendix.title}
                onChangeText={(text) => setNewAppendix({ ...newAppendix, title: text })}
              />
            </View>

            <View className="mb-6">
              <Text className="text-sm font-medium text-gray-700 mb-2">Mô tả</Text>
              <TextInput
                className="bg-gray-50 border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                placeholder="Mô tả ngắn gọn về nội dung phụ lục"
                multiline
                numberOfLines={3}
                textAlignVertical="top"
                value={newAppendix.description}
                onChangeText={(text) => setNewAppendix({ ...newAppendix, description: text })}
              />
            </View>

            <TouchableOpacity
              onPress={handleAddAppendix}
              disabled={!newAppendix.title}
              className={`py-4 rounded-lg items-center mb-2 ${
                newAppendix.title ? 'bg-blue-600' : 'bg-gray-300'
              }`}
            >
              <Text className="text-white font-semibold text-base">Thêm phụ lục</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
