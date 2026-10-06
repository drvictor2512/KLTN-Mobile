import { useState } from 'react';
import { Text, View } from 'react-native';
import { Building2, Plus } from 'lucide-react-native';

import { MainHeader } from '@/components/contracthub/headers';
import { PageTitle, PrimaryButton, Screen, SearchField } from '@/components/contracthub/ui';
import { navigate } from '@/lib/navigate';

export default function PartnersScreen() {
  const [query, setQuery] = useState('');

  return (
    <Screen header={<MainHeader variant="partners" />} contentClassName="px-4 py-4 gap-4">
      <PageTitle
        eyebrow="DANH BẠ"
        title="Đối tác"
        description="Danh sách chỉ bao gồm đối tác thuộc tài khoản hiện tại."
      />

      <View className="gap-2 rounded-xl border border-slate-200/90 bg-white p-3 shadow-sm">
        <SearchField placeholder="Tìm theo tên hoặc email..." value={query} onChangeText={setQuery} />
        <View className="items-end pt-1">
          <Text className="text-[11px] font-medium text-slate-400">0 đối tác</Text>
        </View>
      </View>

      <View className="mt-1 items-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white p-6 shadow-sm">
        <View className="mb-1 h-14 w-14 items-center justify-center rounded-2xl border border-blue-100 bg-blue-50">
          <Building2 size={28} color="#0052cc" />
        </View>
        <Text className="text-base font-bold text-slate-900">Chưa có đối tác</Text>
        <Text className="max-w-[240px] text-center text-xs leading-normal text-slate-500">
          Thêm đối tác để sử dụng khi tạo và quản lý hợp đồng.
        </Text>
        <View className="w-full pt-2">
          <PrimaryButton label="Tạo đối tác đầu tiên" icon={Plus} onPress={() => navigate('/partners/add')} />
        </View>
      </View>
    </Screen>
  );
}
