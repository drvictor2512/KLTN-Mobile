import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ArrowLeft, Plus, Mail, Phone, User, X, Trash2, Edit2 } from 'lucide-react-native';

interface Signer {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  order: number;
}

export default function ContractSigners() {
  const [signers, setSigners] = useState<Signer[]>([
    {
      id: '1',
      name: 'Nguyễn Văn A',
      email: 'nguyenvana@example.com',
      phone: '0901234567',
      role: 'Bên A - Đại diện công ty',
      order: 1,
    },
    {
      id: '2',
      name: 'Trần Thị B',
      email: 'tranthib@example.com',
      phone: '0909876543',
      role: 'Bên B - Khách hàng',
      order: 2,
    },
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newSigner, setNewSigner] = useState({
    name: '',
    email: '',
    phone: '',
    role: '',
  });

  const handleAddSigner = () => {
    if (newSigner.name && newSigner.email) {
      const signer: Signer = {
        id: Date.now().toString(),
        name: newSigner.name,
        email: newSigner.email,
        phone: newSigner.phone,
        role: newSigner.role,
        order: signers.length + 1,
      };
      setSigners([...signers, signer]);
      setNewSigner({ name: '', email: '', phone: '', role: '' });
      setShowAddModal(false);
    }
  };

  const handleDeleteSigner = (id: string) => {
    setSigners(signers.filter((s) => s.id !== id));
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="bg-white border-b border-gray-200">
        <View className="flex-row items-center justify-between px-4 py-4">
          <View className="flex-row items-center flex-1">
            <TouchableOpacity onPress={() => router.back()} className="mr-3">
              <ArrowLeft size={24} color="#1f2937" />
            </TouchableOpacity>
            <Text className="text-xl font-semibold text-gray-900">Người ký Hợp đồng</Text>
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
            Thêm danh sách người ký cho hợp đồng. Họ sẽ nhận được thông báo qua email khi đến lượt ký.
          </Text>
        </View>

        <View className="bg-white rounded-lg border border-gray-200">
          {signers.map((signer, index) => (
            <View
              key={signer.id}
              className={`p-4 ${index < signers.length - 1 ? 'border-b border-gray-200' : ''}`}
            >
              <View className="flex-row items-start justify-between mb-2">
                <View className="flex-1">
                  <View className="flex-row items-center mb-1">
                    <View className="bg-blue-100 w-8 h-8 rounded-full items-center justify-center mr-2">
                      <Text className="text-blue-600 font-semibold">{signer.order}</Text>
                    </View>
                    <Text className="text-lg font-semibold text-gray-900">{signer.name}</Text>
                  </View>
                  {signer.role && (
                    <Text className="text-sm text-gray-600 mb-2 ml-10">{signer.role}</Text>
                  )}
                </View>
                <View className="flex-row items-center">
                  <TouchableOpacity className="mr-2 p-2">
                    <Edit2 size={18} color="#6b7280" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleDeleteSigner(signer.id)}
                    className="p-2"
                  >
                    <Trash2 size={18} color="#ef4444" />
                  </TouchableOpacity>
                </View>
              </View>

              <View className="ml-10">
                <View className="flex-row items-center mb-2">
                  <Mail size={16} color="#6b7280" />
                  <Text className="text-sm text-gray-700 ml-2">{signer.email}</Text>
                </View>
                {signer.phone && (
                  <View className="flex-row items-center">
                    <Phone size={16} color="#6b7280" />
                    <Text className="text-sm text-gray-700 ml-2">{signer.phone}</Text>
                  </View>
                )}
              </View>
            </View>
          ))}
        </View>

        {signers.length === 0 && (
          <View className="bg-white rounded-lg p-8 items-center border border-gray-200">
            <User size={48} color="#d1d5db" />
            <Text className="text-gray-500 mt-3 text-center">Chưa có người ký nào</Text>
            <Text className="text-gray-400 text-sm text-center mt-1">
              Nhấn nút "Thêm" để thêm người ký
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
          <View className="bg-white rounded-t-3xl p-6 max-h-[90%]">
            <View className="flex-row items-center justify-between mb-6">
              <Text className="text-xl font-semibold text-gray-900">Thêm người ký</Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <X size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View className="mb-4">
                <Text className="text-sm font-medium text-gray-700 mb-2">
                  Họ và tên <Text className="text-red-500">*</Text>
                </Text>
                <TextInput
                  className="bg-gray-50 border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="Nhập họ và tên"
                  value={newSigner.name}
                  onChangeText={(text) => setNewSigner({ ...newSigner, name: text })}
                />
              </View>

              <View className="mb-4">
                <Text className="text-sm font-medium text-gray-700 mb-2">
                  Email <Text className="text-red-500">*</Text>
                </Text>
                <TextInput
                  className="bg-gray-50 border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="Nhập email"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={newSigner.email}
                  onChangeText={(text) => setNewSigner({ ...newSigner, email: text })}
                />
              </View>

              <View className="mb-4">
                <Text className="text-sm font-medium text-gray-700 mb-2">Số điện thoại</Text>
                <TextInput
                  className="bg-gray-50 border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="Nhập số điện thoại"
                  keyboardType="phone-pad"
                  value={newSigner.phone}
                  onChangeText={(text) => setNewSigner({ ...newSigner, phone: text })}
                />
              </View>

              <View className="mb-6">
                <Text className="text-sm font-medium text-gray-700 mb-2">Vai trò</Text>
                <TextInput
                  className="bg-gray-50 border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="Ví dụ: Bên A - Đại diện công ty"
                  value={newSigner.role}
                  onChangeText={(text) => setNewSigner({ ...newSigner, role: text })}
                />
              </View>

              <TouchableOpacity
                onPress={handleAddSigner}
                disabled={!newSigner.name || !newSigner.email}
                className={`py-4 rounded-lg items-center ${
                  newSigner.name && newSigner.email ? 'bg-blue-600' : 'bg-gray-300'
                }`}
              >
                <Text className="text-white font-semibold text-base">Thêm người ký</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
