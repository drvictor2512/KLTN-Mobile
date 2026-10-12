import { useCallback, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { ShieldCheck, ShieldOff } from 'lucide-react-native';
import { BackBar } from '@/components/contracthub/headers';
import { Card, PrimaryButton, Screen, SecondaryButton } from '@/components/contracthub/ui';
import { AccountRoleBadge } from '@/components/admin-users/account-role-badge';
import { UpdateAccountRoleDialog } from '@/components/admin-users/update-account-role-dialog';
import { useAuth } from '@/lib/auth/auth-context';
import { getAdminUser } from '@/lib/admin-users/api';
import { useAdminResource } from '@/lib/admin-users/use-admin-resource';
import { adminUserDate } from '@/lib/admin-users/utils';

export default function AdminUserDetailScreen() {
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const { user: currentUser } = useAuth();
  const resource = useAdminResource(useCallback(signal => getAdminUser(userId, signal), [userId]));
  const [editing, setEditing] = useState(false);
  const user = resource.data;
  const self = user?.id === currentUser?.id;
  return <Screen header={<View className="border-b border-slate-200 bg-white px-4 pb-3 pt-2"><BackBar label="Danh sách người dùng" fallback="/admin/users" /><Text className="mt-3 text-xl font-bold text-slate-900">{user?.fullName ?? 'Thông tin người dùng'}</Text>{user ? <Text className="mt-1 text-xs text-slate-500">Cập nhật lần cuối {adminUserDate(user.updatedAt)}</Text> : null}</View>} contentClassName="gap-4 px-4 py-4">
    {resource.loading ? <ActivityIndicator color="#0052cc" /> : null}
    {resource.error ? <Card className="gap-3"><Text accessibilityRole="alert" className="text-xs text-rose-600">{resource.error}</Text><SecondaryButton label="Thử lại" onPress={resource.retry} /></Card> : null}
    {user ? <>
      {self ? <Card className="gap-2"><Text className="text-xs font-semibold text-slate-800">Đây là tài khoản đang đăng nhập</Text><Text className="text-xs text-slate-600">Bạn không thể tự thay đổi vai trò của chính mình. Hãy dùng một tài khoản quản trị khác nếu cần cập nhật.</Text></Card> : null}
      <Card className="gap-3"><Text className="text-sm font-semibold text-slate-900">Thông tin tài khoản</Text>
        <View className="gap-1 rounded-xl bg-slate-50 p-3"><Text className="text-[11px] text-slate-500">Email</Text><Text selectable className="text-xs text-slate-800">{user.email}</Text></View>
        <View className="gap-1 rounded-xl bg-slate-50 p-3"><Text className="text-[11px] text-slate-500">Số điện thoại</Text><Text className="text-xs text-slate-800">{user.phone ?? 'Chưa cung cấp'}</Text></View>
        <View className="gap-2 rounded-xl bg-slate-50 p-3"><Text className="text-[11px] text-slate-500">Vai trò tài khoản</Text><AccountRoleBadge role={user.role} /></View>
        <View className="gap-1 rounded-xl bg-slate-50 p-3"><Text className="text-[11px] text-slate-500">Ngày tạo</Text><Text className="text-xs text-slate-800">{adminUserDate(user.createdAt)}</Text></View>
        <View className="gap-1 rounded-xl bg-slate-50 p-3"><Text className="text-[11px] text-slate-500">ID người dùng</Text><Text selectable className="font-mono text-xs text-slate-800">{user.id}</Text></View>
      </Card>
      {!self ? <PrimaryButton label={user.role === 'ADMIN' ? 'Gỡ quyền quản trị' : 'Cấp quyền quản trị'} icon={user.role === 'ADMIN' ? ShieldOff : ShieldCheck} onPress={() => setEditing(true)} /> : null}
      {editing && !self ? <UpdateAccountRoleDialog key={user.id + user.role} user={user} onClose={() => setEditing(false)} onUpdated={() => { setEditing(false); resource.retry(); }} /> : null}
    </> : null}
  </Screen>;
}
