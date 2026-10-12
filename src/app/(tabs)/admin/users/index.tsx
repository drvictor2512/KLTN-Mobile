import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { UsersRound } from 'lucide-react-native';
import { BackBar } from '@/components/contracthub/headers';
import { Card, EmptyState, PrimaryButton, Screen, SearchField, SecondaryButton } from '@/components/contracthub/ui';
import { AccountRoleBadge } from '@/components/admin-users/account-role-badge';
import { listAdminUsers } from '@/lib/admin-users/api';
import { useAdminResource } from '@/lib/admin-users/use-admin-resource';
import { adminUserDate } from '@/lib/admin-users/utils';
import { navigate } from '@/lib/navigate';

export default function AdminUserListScreen() {
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  useEffect(() => {
    const timer = setTimeout(() => { setSearch(query.trim()); setPage(1); }, 300);
    return () => clearTimeout(timer);
  }, [query]);
  const resource = useAdminResource(useCallback(signal => listAdminUsers({ page, limit: 20, ...(search ? { search } : {}) }, signal), [page, search]));
  useEffect(() => {
    if (resource.data && page > Math.max(1, resource.data.totalPages)) setPage(Math.max(1, resource.data.totalPages));
  }, [resource.data, page]);
  return <Screen header={<View className="border-b border-slate-200 bg-white px-4 pb-3 pt-2"><BackBar label="Tổng quan" fallback="/dashboard" /><Text className="mt-3 text-xl font-bold text-slate-900">Quản lý người dùng</Text><Text className="mt-1 text-xs text-slate-500">Quản lý vai trò tài khoản. Quyền ký tài liệu được quản lý riêng theo từng hợp đồng hoặc phụ lục.</Text></View>} contentClassName="gap-4 px-4 py-4">
    <Card className="gap-3"><SearchField placeholder="Tìm theo họ tên hoặc email..." value={query} onChangeText={value => setQuery(value.slice(0, 255))} /><View className="flex-row items-center justify-between"><Text className="text-xs text-slate-500">{resource.data ? resource.data.total + ' người dùng' : 'Đang tải...'}</Text><SecondaryButton label="Làm mới" onPress={resource.retry} /></View></Card>
    {resource.loading ? <ActivityIndicator color="#0052cc" /> : null}
    {resource.error ? <Card className="gap-3"><Text accessibilityRole="alert" className="text-xs text-rose-600">{resource.error}</Text><SecondaryButton label="Thử lại" onPress={resource.retry} /></Card> : null}
    {resource.data?.data.length === 0 ? <EmptyState icon={UsersRound} title={search ? 'Không tìm thấy người dùng' : 'Chưa có người dùng'} description={search ? 'Không có người dùng nào khớp với từ khoá hiện tại.' : 'Hệ thống chưa có tài khoản người dùng.'} actionLabel={search ? 'Xoá tìm kiếm' : undefined} onAction={() => { setQuery(''); setSearch(''); setPage(1); }} /> : null}
    {resource.data?.data.map(user => <Card key={user.id} className="gap-3">
      <Pressable className="gap-2" onPress={() => navigate('/admin/users/' + user.id)}><Text className="text-sm font-semibold text-slate-900">{user.fullName}</Text><AccountRoleBadge role={user.role} /></Pressable>
      <View className="gap-2 rounded-xl bg-slate-50 p-3"><Text selectable className="text-xs text-slate-600">{user.email}</Text><Text className="text-xs text-slate-600">{user.phone ?? 'Chưa có số điện thoại'}</Text><Text className="text-[11px] text-slate-500">Tạo lúc: {adminUserDate(user.createdAt)}</Text></View>
      <SecondaryButton label="Xem chi tiết" onPress={() => navigate('/admin/users/' + user.id)} />
    </Card>)}
    {resource.data && resource.data.totalPages > 1 ? <View className="flex-row items-center justify-between gap-2"><PrimaryButton label="Trang trước" disabled={page <= 1 || resource.loading} onPress={() => setPage(value => value - 1)} /><Text className="text-xs text-slate-500">{resource.data.page}/{resource.data.totalPages}</Text><PrimaryButton label="Trang sau" disabled={page >= resource.data.totalPages || resource.loading} onPress={() => setPage(value => value + 1)} /></View> : null}
  </Screen>;
}
