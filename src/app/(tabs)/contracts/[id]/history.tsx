import { Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Clock } from 'lucide-react-native';

import { BackBar, ContractTabs } from '@/components/contracthub/headers';
import { EmptyState, Screen, StatusBadge } from '@/components/contracthub/ui';
import { findContract } from '@/data/mock';

export default function ContractHistoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const contract = findContract(id);

  return (
    <Screen
      header={
        <View>
          <View className="border-b border-slate-200 bg-white px-4 pb-3 pt-2">
            <BackBar label="Danh sách hợp đồng" fallback="/contracts" />
            <View className="mt-1.5 flex-row items-center justify-between">
              <View className="flex-1 pr-2">
                <Text className="text-lg font-bold leading-snug tracking-tight text-slate-900">Lịch sử hợp đồng</Text>
                <Text className="mt-0.5 text-xs text-slate-500">
                  {contract.code} · {contract.name}
                </Text>
              </View>
              <StatusBadge status={contract.status} />
            </View>
          </View>
          <ContractTabs active="history" contractId={contract.id} variant="soft" />
        </View>
      }
      contentClassName="px-4 py-4">
      <EmptyState
        icon={Clock}
        title="Chưa có lịch sử"
        description="Các thay đổi và hoạt động ký của hợp đồng sẽ hiển thị tại đây."
      />
    </Screen>
  );
}
