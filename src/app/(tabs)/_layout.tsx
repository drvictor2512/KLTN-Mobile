import { Tabs } from 'expo-router/js-tabs';

import { BottomNav } from '@/components/contracthub/bottom-nav';

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <BottomNav {...props} />}>
      <Tabs.Screen name="dashboard" options={{ title: 'Tổng quan' }} />
      <Tabs.Screen name="contracts" options={{ title: 'Hợp đồng' }} />
      <Tabs.Screen name="to-sign" options={{ title: 'Cần ký' }} />
      <Tabs.Screen name="partners" options={{ title: 'Đối tác' }} />
      <Tabs.Screen name="profile" options={{ title: 'Hồ sơ', href: null }} />
      <Tabs.Screen name="admin" options={{ title: 'Quản trị', href: null }} />
    </Tabs>
  );
}
