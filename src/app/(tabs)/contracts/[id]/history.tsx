import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Clock } from 'lucide-react-native';

import { BackBar, ContractTabs } from '@/components/contracthub/headers';
import { Card, EmptyState, PrimaryButton, Screen, SecondaryButton, StatusBadge } from '@/components/contracthub/ui';
import { getContract } from '@/lib/contracts/api';
import { useContractResource } from '@/lib/contracts/use-contract-resource';
import { ContractAuditTimeline } from '@/components/contracts/contract-audit-timeline';
import { useContractAuditLogs } from '@/lib/audit-logs/use-contract-audit-logs';
import { ContractApiState } from '@/components/contracthub/contract-api-state';

export default function ContractHistoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ContractHistory key={id} contractId={id} />;
}
function ContractHistory({ contractId: id }: { contractId: string }) {
  const resource = useContractResource(useCallback(() => getContract(id), [id]));

  const [page, setPage] = useState(1);
  const history = useContractAuditLogs(id, page);
  useEffect(() => { if (history.data && page > Math.max(1, history.data.totalPages)) setPage(Math.max(1, history.data.totalPages)); }, [history.data, page]);

  if (!resource.data) return <ContractApiState error={resource.error} retry={resource.retry} />;
  const contract = resource.data;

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
                  {contract.code} · {contract.title}
                </Text>
              </View>
              <StatusBadge status={contract.status} />
            </View>
          </View>
          <ContractTabs active="history" contractId={id} variant="soft" />
        </View>
      }
      contentClassName="px-4 py-4 gap-4">
      <SecondaryButton label="Làm mới lịch sử" onPress={() => { history.retry(); resource.retry(); }} />
      {history.loading ? <ActivityIndicator color="#0052cc" /> : null}
      {history.error ? <Card className="gap-3"><Text accessibilityRole="alert" className="text-xs text-rose-600">{history.error}</Text><SecondaryButton label="Thử lại" onPress={() => { history.retry(); resource.retry(); }} /></Card> : null}
      {history.data?.data.length === 0 ? <EmptyState icon={Clock} title="Chưa có lịch sử" description="Các thay đổi, hoạt động ký và tác vụ hệ thống của hợp đồng sẽ hiển thị tại đây." /> : null}
      {history.data && history.data.data.length > 0 ? <Card className="gap-4">
        <View className="gap-1"><Text className="text-sm font-bold text-slate-900">Dòng thời gian hợp đồng</Text><Text className="text-xs text-slate-500">Nhật ký chỉ đọc giúp đối chiếu ai đã thực hiện thay đổi và thời điểm xảy ra.</Text><Text className="text-[11px] text-slate-500">{history.data.total} hoạt động</Text></View>
        <ContractAuditTimeline logs={history.data.data} />
        <View className="flex-row items-center justify-between gap-2">
          <PrimaryButton label="Trang trước" disabled={page <= 1} onPress={() => setPage(value => value - 1)} />
          <Text className="text-xs text-slate-500">{history.data.page}/{Math.max(1, history.data.totalPages)}</Text>
          <PrimaryButton label="Trang sau" disabled={page >= history.data.totalPages} onPress={() => setPage(value => value + 1)} />
        </View>
      </Card> : null}
    </Screen>
  );
}

