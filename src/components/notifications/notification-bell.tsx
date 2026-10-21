import { Pressable, Text, View } from 'react-native';
import { Bell } from 'lucide-react-native';
import { useAuth } from '@/lib/auth/auth-context';
import { useNotifications } from '@/lib/notifications/use-notifications';
import { navigate } from '@/lib/navigate';

export function NotificationBell() {
  const { user, status } = useAuth();
  return status === 'authenticated' && user ? <AccountBell key={user.id} /> : null;
}
function AccountBell() {
  const resource = useNotifications(1, 1);
  const count = resource.data?.unreadCount;
  const label = resource.error ? 'Thông báo — không thể tải số chưa đọc' : count === undefined ? 'Mở thông báo' : `Thông báo: ${count} chưa đọc`;
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={() => navigate('/notifications')} className="relative h-8 w-8 items-center justify-center rounded-full active:bg-slate-100">
    <Bell size={20} color="#64748b" strokeWidth={1.8} />
    {count ? <View className="absolute -right-2 -top-1 min-w-4 items-center rounded-full bg-brand px-1"><Text className="text-[10px] font-semibold text-white">{count > 99 ? '99+' : count}</Text></View> : resource.error ? <Text className="absolute right-0 top-0 text-xs font-bold text-rose-600">!</Text> : null}
  </Pressable>;
}
