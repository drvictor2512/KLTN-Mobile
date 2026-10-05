import React, { useState } from 'react';
import { View, Text, TouchableOpacity, SafeAreaView, ScrollView, FlatList } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, Bell, CheckCircle, AlertCircle, Info, Clock } from 'lucide-react-native';

type NotificationType = 'success' | 'warning' | 'info' | 'pending';

interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  time: string;
  isRead: boolean;
}

export default function NotificationsScreen() {
  const router = useRouter();
  const [selectedTab, setSelectedTab] = useState<'all' | 'unread'>('all');

  const notifications: Notification[] = [
    {
      id: '1',
      type: 'success',
      title: 'Ký hợp đồng thành công',
      message: 'Hợp đồng "Hợp đồng mua bán" đã được ký thành công',
      time: '5 phút trước',
      isRead: false,
    },
    {
      id: '2',
      type: 'warning',
      title: 'Hợp đồng sắp hết hạn',
      message: 'Hợp đồng "Hợp đồng thuê văn phòng" sẽ hết hạn trong 3 ngày',
      time: '2 giờ trước',
      isRead: false,
    },
    {
      id: '3',
      type: 'info',
      title: 'Đối tác mới được thêm',
      message: 'Công ty TNHH XYZ đã được thêm vào danh sách đối tác',
      time: '1 ngày trước',
      isRead: true,
    },
    {
      id: '4',
      type: 'pending',
      title: 'Yêu cầu ký hợp đồng',
      message: 'Bạn có 1 hợp đồng đang chờ ký từ Công ty ABC',
      time: '2 ngày trước',
      isRead: true,
    },
  ];

  const getIcon = (type: NotificationType) => {
    switch (type) {
      case 'success':
        return <CheckCircle size={24} color="#10B981" />;
      case 'warning':
        return <AlertCircle size={24} color="#F59E0B" />;
      case 'info':
        return <Info size={24} color="#3B82F6" />;
      case 'pending':
        return <Clock size={24} color="#6B7280" />;
    }
  };

  const getBgColor = (type: NotificationType) => {
    switch (type) {
      case 'success':
        return 'bg-green-50';
      case 'warning':
        return 'bg-yellow-50';
      case 'info':
        return 'bg-blue-50';
      case 'pending':
        return 'bg-gray-50';
    }
  };

  const filteredNotifications = selectedTab === 'all'
    ? notifications
    : notifications.filter(n => !n.isRead);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-4 border-b border-gray-200">
        <TouchableOpacity onPress={() => router.back()} className="p-2">
          <ArrowLeft size={24} color="#000" />
        </TouchableOpacity>
        <Text className="text-lg font-semibold">Thông báo</Text>
        <TouchableOpacity className="p-2">
          <Text className="text-sm text-blue-600 font-medium">Đánh dấu đã đọc</Text>
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View className="flex-row px-4 py-3 border-b border-gray-200">
        <TouchableOpacity
          onPress={() => setSelectedTab('all')}
          className={`flex-1 py-2 ${selectedTab === 'all' ? 'border-b-2 border-blue-600' : ''}`}
        >
          <Text className={`text-center font-medium ${selectedTab === 'all' ? 'text-blue-600' : 'text-gray-600'}`}>
            Tất cả ({notifications.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setSelectedTab('unread')}
          className={`flex-1 py-2 ${selectedTab === 'unread' ? 'border-b-2 border-blue-600' : ''}`}
        >
          <Text className={`text-center font-medium ${selectedTab === 'unread' ? 'text-blue-600' : 'text-gray-600'}`}>
            Chưa đọc ({unreadCount})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Notifications List */}
      <ScrollView className="flex-1">
        {filteredNotifications.length > 0 ? (
          filteredNotifications.map((notification) => (
            <TouchableOpacity
              key={notification.id}
              className={`p-4 border-b border-gray-100 ${!notification.isRead ? 'bg-blue-50' : ''}`}
            >
              <View className="flex-row">
                <View className={`w-12 h-12 rounded-full items-center justify-center ${getBgColor(notification.type)}`}>
                  {getIcon(notification.type)}
                </View>
                <View className="ml-3 flex-1">
                  <View className="flex-row items-center justify-between mb-1">
                    <Text className="text-base font-semibold flex-1">
                      {notification.title}
                    </Text>
                    {!notification.isRead && (
                      <View className="w-2 h-2 bg-blue-600 rounded-full ml-2" />
                    )}
                  </View>
                  <Text className="text-sm text-gray-600 mb-2">
                    {notification.message}
                  </Text>
                  <Text className="text-xs text-gray-500">
                    {notification.time}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          ))
        ) : (
          <View className="items-center justify-center py-16">
            <Bell size={64} color="#D1D5DB" />
            <Text className="text-gray-500 mt-4">Không có thông báo</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
