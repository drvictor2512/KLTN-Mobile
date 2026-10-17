import { useCallback } from 'react';
import { Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Building2, FilePlus2, Mail, MapPin, Pencil, Phone } from 'lucide-react-native';

import { BackBar } from '@/components/contracthub/headers';
import { Card, PrimaryButton, Screen, SecondaryButton } from '@/components/contracthub/ui';
import { DeletePartnerDialog } from '@/components/partners/delete-partner-dialog';
import { PartnerApiState } from '@/components/partners/partner-api-state';
import { getPartner } from '@/lib/partners/api';
import { usePartnerResource } from '@/lib/partners/use-partner-resource';
import { navigate } from '@/lib/navigate';

export default function PartnerDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const resource = usePartnerResource(useCallback((signal: AbortSignal) => getPartner(id, signal), [id]));
  if (!resource.data) return <PartnerApiState error={resource.error} retry={resource.retry} />;
  const partner = resource.data;
  return <Screen header={<View className="border-b border-slate-200 bg-white px-4 pb-3 pt-2">
    <BackBar label="Danh sách đối tác" fallback="/partners" />
    <Text className="mt-1.5 text-xl font-bold tracking-tight text-slate-900">Chi tiết đối tác</Text>
  </View>} contentClassName="px-4 py-4 gap-4">
    <View className="flex-row items-start gap-3">
      <View className="h-11 w-11 items-center justify-center rounded-xl border border-blue-100 bg-blue-50"><Building2 size={22} color="#0052cc" /></View>
      <View className="flex-1"><Text className="text-lg font-bold text-slate-900">{partner.name}</Text>
        <Text className="mt-1 text-xs text-slate-500">Cập nhật lần cuối {new Date(partner.updatedAt).toLocaleDateString('vi-VN')}</Text>
      </View>
    </View>
    <View className="flex-row items-center gap-2">
      <SecondaryButton label="Chỉnh sửa" icon={Pencil} className="flex-1" onPress={() => navigate('/partners/' + partner.id + '/edit')} />
      <DeletePartnerDialog partner={partner} onDeleted={() => router.dismissTo('/partners')} />
    </View>
    <Card className="gap-3">
      <Text className="text-sm font-bold text-slate-900">Thông tin liên hệ</Text>
      {[
        { Icon: Mail, label: 'Email', value: partner.email },
        { Icon: Phone, label: 'Số điện thoại', value: partner.phone },
        { Icon: MapPin, label: 'Địa chỉ', value: partner.address },
      ].map(({ Icon, label, value }) => <View key={label} className="flex-row items-start gap-3 rounded-xl bg-slate-50 p-3">
        <Icon size={16} color="#64748b" /><View className="flex-1"><Text className="text-[11px] text-slate-500">{label}</Text><Text selectable className="mt-1 text-xs font-medium text-slate-700">{value ?? 'Chưa cung cấp'}</Text></View>
      </View>)}
    </Card>
    <PrimaryButton label="Tạo hợp đồng" icon={FilePlus2} onPress={() => navigate('/contracts/create')} />
  </Screen>;
}

