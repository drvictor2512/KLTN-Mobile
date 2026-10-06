import { Text, View } from 'react-native';
import { Building2 } from 'lucide-react-native';

import { BackBar } from '@/components/contracthub/headers';
import { EmptyState, Screen } from '@/components/contracthub/ui';

export default function PartnerDetailScreen() {
  return (
    <Screen
      header={
        <View className="border-b border-slate-200 bg-white px-4 pb-3 pt-2">
          <BackBar label="Danh sách đối tác" fallback="/partners" />
          <Text className="mt-1.5 text-xl font-bold tracking-tight text-slate-900">Chi tiết đối tác</Text>
        </View>
      }
      contentClassName="px-4 py-4">
      <EmptyState
        icon={Building2}
        title="Chưa có thông tin"
        description="Thông tin liên hệ và hợp đồng của đối tác sẽ hiển thị tại đây."
      />
    </Screen>
  );
}
