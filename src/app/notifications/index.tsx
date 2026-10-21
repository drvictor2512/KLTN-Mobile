import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Bell, CheckCircle, AlertCircle, Clock } from 'lucide-react-native';
import { PrimaryButton, SecondaryButton } from '@/components/contracthub/ui';
import { useAuth } from '@/lib/auth/auth-context';
import { useNotifications } from '@/lib/notifications/use-notifications';
import { markAllNotificationsRead, markNotificationRead } from '@/lib/notifications/api';
import { emitNotificationRead } from '@/lib/notifications/events';
import { emailStatusLabel, notificationActionPath, notificationErrorMessage } from '@/lib/notifications/utils';
import type { AppNotification } from '@/lib/notifications/types';
import { goBack, navigate } from '@/lib/navigate';

export default function NotificationsScreen() {
  const { user, status } = useAuth();
  return status === 'authenticated' && user ? <NotificationInbox key={user.id} userId={user.id} /> : null;
}
function NotificationInbox({ userId }: { userId: string }) {
  const [selectedTab, setSelectedTab] = useState<'all' | 'unread'>('all');
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const lock = useRef(false);
  const active = useRef<AbortController | null>(null);
  const resource = useNotifications(page);
  const data = resource.data;
  useFocusEffect(useCallback(() => {
    const controller = new AbortController(); active.current = controller; lock.current = false; setBusy(''); setError('');
    return () => controller.abort();
  }, []));
  useEffect(() => {
    if (data && page > Math.max(1, data.totalPages)) setPage(Math.max(1, data.totalPages));
  }, [data, page]);
  const read = async (item?: AppNotification, open = false) => {
    const controller = active.current;
    if (lock.current || !controller || controller.signal.aborted) return;
    const path = item ? notificationActionPath(item.actionPath) : null;
    if (item?.readAt) { if (open && path) navigate(path); return; }
    if (!item && !data?.unreadCount) return;
    lock.current = true; setBusy(item?.id ?? 'all'); setError('');
    try {
      if (item) await markNotificationRead(item.id, controller.signal); else await markAllNotificationsRead(controller.signal);
      if (controller.signal.aborted) return;
      emitNotificationRead({ userId, id: item?.id, readAt: new Date().toISOString() });
      if (open && path) navigate(path);
    } catch (cause) { if (!controller.signal.aborted) setError(notificationErrorMessage(cause)); }
    finally { if (active.current === controller && !controller.signal.aborted) { lock.current = false; setBusy(''); } }
  };
  const items = data?.items.filter(item => selectedTab === 'all' || !item.readAt) ?? [];
  return <SafeAreaView className="flex-1 bg-white" edges={['top', 'left', 'right', 'bottom']}>
    <View className="flex-row items-center justify-between border-b border-gray-200 px-4 py-4">
      <Pressable accessibilityRole="button" accessibilityLabel="Quay lại" onPress={() => goBack('/dashboard')} className="p-2"><ArrowLeft size={24} color="#000" /></Pressable>
      <Text className="text-lg font-semibold">Thông báo</Text>
      <Pressable accessibilityRole="button" disabled={Boolean(busy) || !data?.unreadCount} onPress={() => void read()} className="p-2"><Text className={data?.unreadCount && !busy ? 'text-xs font-medium text-blue-600' : 'text-xs text-slate-400'}>{busy === 'all' ? 'Đang cập nhật...' : 'Đọc tất cả'}</Text></Pressable>
    </View>
    <View className="flex-row border-b border-gray-200 px-4 py-3">
      {(['all', 'unread'] as const).map(tab => <Pressable key={tab} accessibilityRole="tab" accessibilityState={{ selected: selectedTab === tab }} onPress={() => setSelectedTab(tab)} className={selectedTab === tab ? 'flex-1 border-b-2 border-blue-600 py-2' : 'flex-1 py-2'}><Text className={selectedTab === tab ? 'text-center font-medium text-blue-600' : 'text-center font-medium text-gray-600'}>{tab === 'all' ? 'Tất cả (' + (data?.total ?? '—') + ')' : 'Chưa đọc (' + (data?.unreadCount ?? '—') + ')'}</Text></Pressable>)}
    </View>
    <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 24 }}>
      <View className="gap-2 px-4 py-3"><Text className="text-xs text-slate-500">Nhắc ký, hoàn tất ký và hết hạn hợp đồng/phụ lục. Hoàn tất ký không đồng nghĩa đã ghi nhận blockchain.</Text>
        {selectedTab === 'unread' ? <Text className="text-xs text-slate-500">Đang lọc thông báo chưa đọc trong trang {page}. Số trên tab là tổng chưa đọc của tài khoản.</Text> : null}
        <SecondaryButton label="Làm mới thông báo" disabled={Boolean(busy) || resource.loading} onPress={resource.retry} />
        {resource.loading ? <ActivityIndicator color="#0052cc" /> : null}
        {resource.error || error ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{error || resource.error}</Text> : null}
      </View>
      {items.map(item => {
        const path = notificationActionPath(item.actionPath);
        const Icon = item.type === 'SIGNING_COMPLETED' ? CheckCircle : item.type === 'DOCUMENT_EXPIRED' ? AlertCircle : Clock;
        const color = item.type === 'SIGNING_COMPLETED' ? '#10b981' : item.type === 'DOCUMENT_EXPIRED' ? '#f59e0b' : '#3b82f6';
        return <View key={item.id} className={item.readAt ? 'border-b border-gray-100 p-4' : 'border-b border-gray-100 bg-blue-50 p-4'}>
          <View className="flex-row"><View className="h-12 w-12 items-center justify-center rounded-full bg-slate-50"><Icon size={24} color={color} /></View>
            <View className="ml-3 flex-1 gap-2"><View className="flex-row items-center justify-between"><Text className="flex-1 text-base font-semibold">{item.title}</Text>{!item.readAt ? <View className="ml-2 h-2 w-2 rounded-full bg-blue-600" /> : null}</View>
              <Text className="text-sm text-gray-600">{item.body}</Text><Text className="text-xs text-gray-500">{new Date(item.createdAt).toLocaleString('vi-VN')}</Text>
              <Text className="text-xs text-slate-500">{emailStatusLabel(item.status)}</Text>
              {path ? <SecondaryButton label="Mở tài liệu / lượt ký" disabled={Boolean(busy)} onPress={() => void read(item, true)} /> : null}
              {!item.readAt ? <SecondaryButton label={busy === item.id ? 'Đang cập nhật...' : 'Đánh dấu đã đọc'} disabled={Boolean(busy)} onPress={() => void read(item)} /> : null}
            </View>
          </View>
        </View>;
      })}
      {data && !items.length ? <View className="items-center gap-3 py-16"><Bell size={64} color="#d1d5db" /><Text className="text-gray-500">{selectedTab === 'unread' ? 'Trang này không có thông báo chưa đọc' : 'Chưa có thông báo trên trang này'}</Text></View> : null}
      {data && data.totalPages > 1 ? <View className="flex-row items-center justify-between gap-2 px-4 py-4"><PrimaryButton label="Trang trước" disabled={page <= 1 || resource.loading || Boolean(busy)} onPress={() => setPage(value => value - 1)} /><Text className="text-xs text-slate-500">{page}/{data.totalPages}</Text><PrimaryButton label="Trang sau" disabled={page >= data.totalPages || page >= 10000 || resource.loading || Boolean(busy)} onPress={() => setPage(value => value + 1)} /></View> : null}
    </ScrollView>
  </SafeAreaView>;
}
