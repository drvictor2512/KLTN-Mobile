import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Building2, Eye, Mail, MapPin, Pencil, Phone, Plus } from 'lucide-react-native';

import { MainHeader } from '@/components/contracthub/headers';
import { Card, EmptyState, PageTitle, PrimaryButton, Screen, SearchField, SecondaryButton } from '@/components/contracthub/ui';
import { DeletePartnerDialog } from '@/components/partners/delete-partner-dialog';
import { listPartners } from '@/lib/partners/api';
import { usePartnerResource } from '@/lib/partners/use-partner-resource';
import { navigate } from '@/lib/navigate';
import { onDeletion, removeDeletedPageItem } from '@/lib/api/deletion-events';

export default function PartnersScreen() {
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  useEffect(() => {
    const timer = setTimeout(() => { setSearch(query.trim()); setPage(1); }, 300);
    return () => clearTimeout(timer);
  }, [query]);
  const resource = usePartnerResource(useCallback((signal: AbortSignal) =>
    listPartners({ page, limit: 20, ...(search ? { search } : {}) }, signal), [page, search]));
  const result = resource.data;
  const { updateData, retry } = resource;
  useEffect(() => onDeletion(event => {
    if (event.entity !== 'partner') return;
    updateData(previous => removeDeletedPageItem(previous, event.id));
    retry();
  }), [updateData, retry]);
  useEffect(() => {
    if (result && page > Math.max(1, result.totalPages)) setPage(Math.max(1, result.totalPages));
  }, [result, page]);

  return (
    <Screen header={<MainHeader variant="partners" />} contentClassName="px-4 py-4 gap-4">
      <PageTitle eyebrow="DANH BẠ" title="Đối tác" description="Danh sách chỉ bao gồm đối tác thuộc tài khoản hiện tại." />
      <View className="gap-2 rounded-xl border border-slate-200/90 bg-white p-3 shadow-sm">
        <SearchField placeholder="Tìm theo tên hoặc email..." value={query} onChangeText={value => setQuery(value.slice(0, 255))} />
        <View className="items-end pt-1">
          <Text className="text-[11px] font-medium text-slate-400">{result ? result.total + ' đối tác' : resource.loading ? 'Đang tải...' : ''}</Text>
        </View>
      </View>
      {resource.error ? <Card className="gap-3">
        <Text className="text-xs text-rose-600">{resource.error}</Text>
        <SecondaryButton label="Thử lại" onPress={resource.retry} />
      </Card> : null}
      {resource.loading && !result ? <ActivityIndicator color="#0052cc" /> : result?.data.length === 0 ? <EmptyState
        icon={Building2} iconRound={false}
        title={search ? 'Không tìm thấy đối tác' : 'Chưa có đối tác'}
        description={search ? 'Không có đối tác nào khớp với từ khoá hiện tại.' : 'Thêm đối tác để sử dụng khi tạo và quản lý hợp đồng.'}
        actionLabel={search ? 'Xoá tìm kiếm' : 'Tạo đối tác đầu tiên'} actionIcon={search ? undefined : Plus}
        onAction={() => { if (search) { setQuery(''); setSearch(''); setPage(1); } else navigate('/partners/add'); }}
        className="mt-1 border-slate-300 shadow-sm" /> : <View className="gap-3">
        {result?.data.map(partner => <Card key={partner.id} className="gap-3">
          <View className="flex-row items-start gap-3">
            <View className="h-10 w-10 items-center justify-center rounded-xl border border-blue-100 bg-blue-50"><Building2 size={20} color="#0052cc" /></View>
            <View className="flex-1">
              <Pressable onPress={() => navigate('/partners/' + partner.id)}><Text className="text-sm font-semibold text-slate-900">{partner.name}</Text></Pressable>
              <Text className="mt-1 text-[11px] text-slate-500">Cập nhật {new Date(partner.updatedAt).toLocaleDateString('vi-VN')}</Text>
            </View>
          </View>
          <View className="gap-2 rounded-xl bg-slate-50 p-3">
            {[
              { Icon: Mail, value: partner.email ?? 'Chưa có email' },
              { Icon: Phone, value: partner.phone ?? 'Chưa có số điện thoại' },
              { Icon: MapPin, value: partner.address ?? 'Chưa có địa chỉ' },
            ].map(({ Icon, value }, index) => <View key={index} className="flex-row items-start gap-2">
              <Icon size={14} color="#64748b" /><Text className="flex-1 text-xs text-slate-600">{value}</Text>
            </View>)}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }} className="border-t border-slate-100 pt-2">
            <View style={{ flex: 1, minWidth: 0 }}>
              <SecondaryButton label="Xem" icon={Eye} onPress={() => navigate('/partners/' + partner.id)} className="rounded-lg px-3 py-1.5" />
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', flexShrink: 0, gap: 4 }}>
              <Pressable accessibilityRole="button" accessibilityLabel={'Sửa ' + partner.name} onPress={() => navigate('/partners/' + partner.id + '/edit')} style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }} className="rounded-lg active:bg-slate-50"><Pencil size={16} color="#64748b" /></Pressable>
              <DeletePartnerDialog partner={partner} compact />
            </View>
          </View>
        </Card>)}
      </View>}
      {result && result.totalPages > 1 ? <View className="flex-row items-center justify-between gap-3">
        <PrimaryButton label="Trang trước" disabled={page <= 1 || resource.loading} onPress={() => setPage(page - 1)} />
        <Text className="text-xs text-slate-500">{result.page}/{result.totalPages}</Text>
        <PrimaryButton label="Trang sau" disabled={page >= result.totalPages || resource.loading} onPress={() => setPage(page + 1)} />
      </View> : null}
    </Screen>
  );
}

