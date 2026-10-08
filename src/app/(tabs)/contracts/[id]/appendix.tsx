import { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { FileText, Plus } from 'lucide-react-native';

import { Avatar } from '@/components/contracthub/brand';
import { BackBar, ContractTabs } from '@/components/contracthub/headers';
import { EmptyState, Screen, SearchField, SelectField } from '@/components/contracthub/ui';
import { statusLabels } from '@/lib/contracts/types';
import { getContract } from '@/lib/contracts/api';
import { useContractResource } from '@/lib/contracts/use-contract-resource';
import { ContractApiState } from '@/components/contracthub/contract-api-state';

const statusOptions = ['Tất cả trạng thái', 'Chờ ký', 'Đã ký', 'Bản nháp'];

export default function ContractAppendixScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const resource = useContractResource(useCallback(() => getContract(id), [id]));
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState(statusOptions[0]);

  if (!resource.data) return <ContractApiState error={resource.error} retry={resource.retry} />;
  const contract = resource.data;

  return (
    <Screen
      header={
        <View>
          <View className="border-b border-gray-100 bg-white px-4 pb-3 pt-2">
            <BackBar
              label="Danh sách hợp đồng"
              fallback="/contracts"
              right={<Avatar initials="T" className="border-2 border-blue-100" />}
            />
            <View className="mt-3 flex-row items-start justify-between">
              <View className="flex-1 pr-2">
                <Text className="text-xl font-bold leading-tight text-gray-900">Phụ lục hợp đồng</Text>
                <Text className="mt-0.5 text-[13px] text-gray-500">
                  {contract.code} · {contract.title}
                </Text>
                <View className="mt-1.5 self-start rounded bg-gray-100 px-2 py-0.5">
                  <Text className="text-[11px] font-medium text-gray-600">
                    {statusLabels[contract.status]}
                  </Text>
                </View>
              </View>
              <Pressable className="flex-row items-center rounded-lg bg-brand px-3.5 py-2.5 shadow-sm shadow-blue-500/20 active:opacity-80">
                <Plus size={16} color="#fff" />
                <Text className="ml-1 text-xs font-semibold text-white">Tạo phụ lục</Text>
              </Pressable>
            </View>
          </View>
          <ContractTabs active="appendix" contractId={id} variant="soft" />
        </View>
      }
      contentClassName="px-4 py-4 gap-4">
      <View className="gap-2.5 rounded-xl border border-gray-200/80 bg-white p-3 shadow-sm">
        <SearchField placeholder="Tìm theo mã hoặc tên phụ lục..." value={query} onChangeText={setQuery} />
        <View className="flex-row items-start justify-between gap-2 pt-0.5">
          <SelectField compact className="w-44" options={statusOptions} value={status} onChange={setStatus} />
          <Text className="pt-1.5 text-xs font-medium text-gray-400">0 phụ lục</Text>
        </View>
      </View>

      <EmptyState
        icon={FileText}
        iconRound={false}
        title="Chưa có phụ lục"
        description="Tạo phụ lục để quản lý tài liệu bổ sung và quy trình ký riêng."
        actionLabel="Tạo phụ lục đầu tiên"
        actionIcon={Plus}
        className="border-2 border-blue-200"
      />
    </Screen>
  );
}

