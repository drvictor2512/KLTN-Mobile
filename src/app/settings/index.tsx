import React from 'react';
import { View, Text, TouchableOpacity, SafeAreaView, ScrollView, Switch } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, Bell, Lock, Globe, Moon, HelpCircle, Shield, FileText, ChevronRight } from 'lucide-react-native';

export default function SettingsScreen() {
  const router = useRouter();
  const [notificationsEnabled, setNotificationsEnabled] = React.useState(true);
  const [darkModeEnabled, setDarkModeEnabled] = React.useState(false);
  const [biometricEnabled, setBiometricEnabled] = React.useState(false);

  const settingsSections = [
    {
      title: 'Chung',
      items: [
        {
          icon: Bell,
          label: 'Thông báo',
          value: notificationsEnabled,
          onValueChange: setNotificationsEnabled,
          type: 'switch'
        },
        {
          icon: Globe,
          label: 'Ngôn ngữ',
          value: 'Tiếng Việt',
          type: 'navigate',
          onPress: () => {}
        },
        {
          icon: Moon,
          label: 'Chế độ tối',
          value: darkModeEnabled,
          onValueChange: setDarkModeEnabled,
          type: 'switch'
        },
      ]
    },
    {
      title: 'Bảo mật',
      items: [
        {
          icon: Lock,
          label: 'Đổi mật khẩu',
          type: 'navigate',
          onPress: () => {}
        },
        {
          icon: Shield,
          label: 'Xác thực sinh trắc học',
          value: biometricEnabled,
          onValueChange: setBiometricEnabled,
          type: 'switch'
        },
        {
          icon: FileText,
          label: 'Nhật ký hoạt động',
          type: 'navigate',
          onPress: () => {}
        },
      ]
    },
    {
      title: 'Hỗ trợ',
      items: [
        {
          icon: HelpCircle,
          label: 'Trung tâm trợ giúp',
          type: 'navigate',
          onPress: () => {}
        },
        {
          icon: FileText,
          label: 'Điều khoản dịch vụ',
          type: 'navigate',
          onPress: () => {}
        },
        {
          icon: Shield,
          label: 'Chính sách bảo mật',
          type: 'navigate',
          onPress: () => {}
        },
      ]
    }
  ];

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-white flex-row items-center justify-between px-4 py-4 border-b border-gray-200">
        <TouchableOpacity onPress={() => router.back()} className="p-2">
          <ArrowLeft size={24} color="#000" />
        </TouchableOpacity>
        <Text className="text-lg font-semibold">Cài đặt</Text>
        <View className="w-10" />
      </View>

      <ScrollView className="flex-1">
        <View className="py-4">
          {settingsSections.map((section, sectionIndex) => (
            <View key={sectionIndex} className="mb-6">
              <Text className="text-sm font-semibold text-gray-600 px-4 mb-2">
                {section.title}
              </Text>

              <View className="bg-white">
                {section.items.map((item, itemIndex) => {
                  const Icon = item.icon;
                  return (
                    <View key={itemIndex}>
                      <TouchableOpacity
                        onPress={item.onPress}
                        disabled={item.type === 'switch'}
                        className="flex-row items-center justify-between px-4 py-4"
                      >
                        <View className="flex-row items-center flex-1">
                          <View className="w-10 h-10 bg-blue-50 rounded-full items-center justify-center">
                            <Icon size={20} color="#3B82F6" />
                          </View>
                          <Text className="text-base ml-3">{item.label}</Text>
                        </View>

                        {item.type === 'switch' && item.onValueChange && (
                          <Switch
                            value={item.value as boolean}
                            onValueChange={item.onValueChange}
                            trackColor={{ false: '#D1D5DB', true: '#3B82F6' }}
                            thumbColor="#fff"
                          />
                        )}

                        {item.type === 'navigate' && (
                          <View className="flex-row items-center">
                            {item.value && (
                              <Text className="text-sm text-gray-600 mr-2">{item.value}</Text>
                            )}
                            <ChevronRight size={20} color="#9CA3AF" />
                          </View>
                        )}
                      </TouchableOpacity>

                      {itemIndex < section.items.length - 1 && (
                        <View className="h-px bg-gray-100 ml-16" />
                      )}
                    </View>
                  );
                })}
              </View>
            </View>
          ))}

          {/* App Version */}
          <View className="bg-white px-4 py-4 mt-4">
            <View className="flex-row justify-between items-center">
              <Text className="text-sm text-gray-600">Phiên bản ứng dụng</Text>
              <Text className="text-sm font-medium text-gray-900">1.0.0</Text>
            </View>
          </View>

          {/* Footer */}
          <View className="items-center py-6">
            <Text className="text-xs text-gray-500 text-center">
              © 2024 Contract Management System
            </Text>
            <Text className="text-xs text-gray-500 text-center mt-1">
              All rights reserved
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
