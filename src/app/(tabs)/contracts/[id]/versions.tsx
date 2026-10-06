import { Pressable, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { ChevronLeft, Copy, ExternalLink, Plus } from 'lucide-react-native';

import { Avatar } from '@/components/contracthub/brand';
import { ContractTabs } from '@/components/contracthub/headers';
import { Screen, StatusBadge } from '@/components/contracthub/ui';
import { contractVersion, findContract } from '@/data/mock';
import { goBack, navigate } from '@/lib/navigate';

export default function ContractVersionsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const contract = findContract(id);

  return (
    <Screen
      header={
        <View>
          <View className="flex-row items-center justify-between border-b border-slate-100 bg-white px-4 py-3">
            <View className="flex-row items-center gap-2">
              <Pressable accessibilityLabel="Quay lại" onPress={() => goBack('/contracts')} className="-ml-1 rounded-full p-1 active:bg-slate-50">
                <ChevronLeft size={20} color="#475569" />
              </Pressable>
              <View>
                <Text className="text-[11px] font-medium text-slate-500">Danh sách hợp đồng</Text>
                <Text className="text-base font-semibold leading-tight text-slate-900">Phiên bản hợp đồng</Text>
              </View>
            </View>
            <Avatar initials="T" size="sm" className="h-7 w-7" />
          </View>
        </View>
      }
      contentClassName="px-4 pt-3.5 pb-6">
      <View className="mb-3.5 rounded-xl border border-slate-100 bg-white p-3.5 shadow-sm">
        <View className="flex-row items-start justify-between">
          <View className="flex-1 pr-2">
            <Text className="text-[11px] font-medium text-slate-400">{contract.code}</Text>
            <Text className="mt-0.5 text-base font-bold text-slate-800">{contract.name}</Text>
          </View>
          <StatusBadge status={contract.status} />
        </View>
        <View className="mt-3.5 border-t border-slate-100 pt-3">
          <Pressable className="flex-row items-center justify-center gap-1.5 rounded-lg bg-brand-700 px-3 py-2 shadow-sm active:opacity-80">
            <Plus size={16} color="#fff" />
            <Text className="text-xs font-semibold text-white">Tạo phiên bản</Text>
          </Pressable>
        </View>
      </View>

      <View className="-mx-4 mb-4">
        <ContractTabs active="versions" contractId={contract.id} variant="soft" />
      </View>

      <View className="gap-3">
        <View className="px-1">
          <Text className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Danh sách phiên bản ({contract.versions})
          </Text>
        </View>
        <View className="overflow-hidden rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <View className="mb-2.5 flex-row items-start justify-between">
            <View>
              <View className="flex-row items-center gap-2">
                <View className="h-2 w-2 rounded-full bg-emerald-500" />
                <Text className="text-sm font-bold text-slate-900">{contractVersion.label}</Text>
              </View>
              <Text className="mt-1 text-xs italic text-slate-500">{contractVersion.note}</Text>
            </View>
            <View className="rounded border border-slate-100 bg-slate-50 px-2 py-0.5">
              <Text className="text-[11px] font-medium text-slate-400">{contractVersion.date}</Text>
            </View>
          </View>
          <View className="mb-3.5 rounded-lg border border-slate-200/70 bg-slate-50 p-2.5">
            <View className="mb-1 flex-row items-center justify-between">
              <Text className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Mã SHA-256</Text>
              <Pressable accessibilityLabel="Sao chép SHA">
                <Copy size={14} color="#94a3b8" />
              </Pressable>
            </View>
            <View className="rounded border border-slate-200 bg-white px-2 py-1">
              <Text className="font-mono text-xs text-slate-700">{contractVersion.shaPreview}</Text>
            </View>
          </View>
          <View className="flex-row gap-2 border-t border-slate-100 pt-2">
            <Pressable
              onPress={() => navigate(`/contracts/${contract.id}`)}
              className="flex-1 items-center rounded-lg border border-slate-200 bg-white px-3 py-1.5 active:bg-slate-50">
              <Text className="text-xs font-medium text-slate-700">Chi tiết</Text>
            </Pressable>
            <Pressable className="flex-1 flex-row items-center justify-center gap-1 rounded-lg border border-brand-200 bg-brand-50 px-3 py-1.5 active:bg-brand-100">
              <Text className="text-xs font-medium text-brand-700">Mở file</Text>
              <ExternalLink size={14} color="#0747a6" />
            </Pressable>
          </View>
        </View>
      </View>
    </Screen>
  );
}
