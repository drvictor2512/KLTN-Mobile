import { ActivityIndicator, Text } from 'react-native';
import { Redirect, Stack } from 'expo-router';
import { Card, Screen, SecondaryButton } from '@/components/contracthub/ui';
import { useAuth } from '@/lib/auth/auth-context';
import { adminRouteDecision } from '@/lib/admin-users/utils';

export default function AdminLayout() {
  const { status, user, retrySession } = useAuth();
  const decision = adminRouteDecision(status, user?.role);
  if (decision === 'loading') return <Screen><ActivityIndicator color="#0052cc" /></Screen>;
  if (decision === 'error') return <Screen><Card className="gap-3"><Text className="text-sm font-semibold text-slate-900">Không thể xác minh quyền truy cập</Text><Text className="text-xs text-slate-600">Không thể xác minh quyền quản trị với máy chủ.</Text><SecondaryButton label="Thử lại" onPress={() => void retrySession()} /></Card></Screen>;
  if (decision === 'login') return <Redirect href="/(auth)/login" />;
  if (decision === 'dashboard') return <Redirect href="/(tabs)/dashboard" />;
  return <Stack screenOptions={{ headerShown: false }} />;
}
