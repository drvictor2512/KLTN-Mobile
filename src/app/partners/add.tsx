import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ArrowLeft, Building2, User, Mail, Phone, MapPin, FileText } from 'lucide-react-native';
import Toast from 'react-native-toast-message';

export default function AddPartner() {
  const [formData, setFormData] = useState({
    companyName: '',
    taxCode: '',
    contactName: '',
    email: '',
    phone: '',
    address: '',
    notes: '',
  });

  const handleSave = () => {
    if (!formData.companyName || !formData.email) {
      Toast.show({
        type: 'error',
        text1: 'Lỗi',
        text2: 'Vui lòng điền đầy đủ thông tin bắt buộc',
      });
      return;
    }

    Toast.show({
      type: 'success',
      text1: 'Thành công',
      text2: 'Đã thêm đối tác mới',
    });

    setTimeout(() => {
      router.back();
    }, 1000);
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="bg-white border-b border-gray-200">
        <View className="flex-row items-center justify-between px-4 py-4">
          <View className="flex-row items-center flex-1">
            <TouchableOpacity onPress={() => router.back()} className="mr-3">
              <ArrowLeft size={24} color="#1f2937" />
            </TouchableOpacity>
            <Text className="text-xl font-semibold text-gray-900">Thêm đối tác</Text>
          </View>
        </View>
      </View>

      <ScrollView className="flex-1 px-4 py-4">
        <View className="bg-blue-50 rounded-lg p-4 mb-4 border border-blue-200">
          <Text className="text-blue-900 text-sm leading-5">
            Thêm thông tin đối tác để dễ dàng quản lý và tạo hợp đồng sau này.
          </Text>
        </View>

        <View className="bg-white rounded-lg p-4 border border-gray-200 mb-4">
          <Text className="text-base font-semibold text-gray-900 mb-4">Thông tin công ty</Text>

          <View className="mb-4">
            <Text className="text-sm font-medium text-gray-700 mb-2">
              Tên công ty <Text className="text-red-500">*</Text>
            </Text>
            <View className="flex-row items-center bg-gray-50 border border-gray-300 rounded-lg px-4 py-3">
              <Building2 size={20} color="#6b7280" />
              <TextInput
                className="flex-1 ml-3 text-gray-900"
                placeholder="Nhập tên công ty"
                value={formData.companyName}
                onChangeText={(text) => setFormData({ ...formData, companyName: text })}
              />
            </View>
          </View>

          <View className="mb-4">
            <Text className="text-sm font-medium text-gray-700 mb-2">Mã số thuế</Text>
            <View className="flex-row items-center bg-gray-50 border border-gray-300 rounded-lg px-4 py-3">
              <FileText size={20} color="#6b7280" />
              <TextInput
                className="flex-1 ml-3 text-gray-900"
                placeholder="Nhập mã số thuế"
                value={formData.taxCode}
                onChangeText={(text) => setFormData({ ...formData, taxCode: text })}
              />
            </View>
          </View>

          <View className="mb-0">
            <Text className="text-sm font-medium text-gray-700 mb-2">Địa chỉ</Text>
            <View className="flex-row items-center bg-gray-50 border border-gray-300 rounded-lg px-4 py-3">
              <MapPin size={20} color="#6b7280" />
              <TextInput
                className="flex-1 ml-3 text-gray-900"
                placeholder="Nhập địa chỉ công ty"
                value={formData.address}
                onChangeText={(text) => setFormData({ ...formData, address: text })}
              />
            </View>
          </View>
        </View>

        <View className="bg-white rounded-lg p-4 border border-gray-200 mb-4">
          <Text className="text-base font-semibold text-gray-900 mb-4">Thông tin liên hệ</Text>

          <View className="mb-4">
            <Text className="text-sm font-medium text-gray-700 mb-2">Người liên hệ</Text>
            <View className="flex-row items-center bg-gray-50 border border-gray-300 rounded-lg px-4 py-3">
              <User size={20} color="#6b7280" />
              <TextInput
                className="flex-1 ml-3 text-gray-900"
                placeholder="Nhập tên người liên hệ"
                value={formData.contactName}
                onChangeText={(text) => setFormData({ ...formData, contactName: text })}
              />
            </View>
          </View>

          <View className="mb-4">
            <Text className="text-sm font-medium text-gray-700 mb-2">
              Email <Text className="text-red-500">*</Text>
            </Text>
            <View className="flex-row items-center bg-gray-50 border border-gray-300 rounded-lg px-4 py-3">
              <Mail size={20} color="#6b7280" />
              <TextInput
                className="flex-1 ml-3 text-gray-900"
                placeholder="Nhập email"
                keyboardType="email-address"
                autoCapitalize="none"
                value={formData.email}
                onChangeText={(text) => setFormData({ ...formData, email: text })}
              />
            </View>
          </View>

          <View className="mb-0">
            <Text className="text-sm font-medium text-gray-700 mb-2">Số điện thoại</Text>
            <View className="flex-row items-center bg-gray-50 border border-gray-300 rounded-lg px-4 py-3">
              <Phone size={20} color="#6b7280" />
              <TextInput
                className="flex-1 ml-3 text-gray-900"
                placeholder="Nhập số điện thoại"
                keyboardType="phone-pad"
                value={formData.phone}
                onChangeText={(text) => setFormData({ ...formData, phone: text })}
              />
            </View>
          </View>
        </View>

        <View className="bg-white rounded-lg p-4 border border-gray-200 mb-4">
          <Text className="text-base font-semibold text-gray-900 mb-4">Ghi chú</Text>

          <View className="mb-0">
            <TextInput
              className="bg-gray-50 border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
              placeholder="Thêm ghi chú về đối tác (không bắt buộc)"
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              value={formData.notes}
              onChangeText={(text) => setFormData({ ...formData, notes: text })}
            />
          </View>
        </View>

        <View className="flex-row mb-6">
          <TouchableOpacity
            onPress={() => router.back()}
            className="flex-1 bg-gray-100 py-4 rounded-lg mr-2"
          >
            <Text className="text-gray-700 font-semibold text-center">Hủy</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleSave}
            className="flex-1 bg-blue-600 py-4 rounded-lg ml-2"
          >
            <Text className="text-white font-semibold text-center">Lưu đối tác</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
