import { Alert, Pressable, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { ArrowRight, CalendarDays, ChevronRight, Clock, Copy, FileText, Link2, Pencil, Plus, SquarePen, Trash2, Users } from 'lucide-react-native';

import { BackBar, ContractTabs } from '@/components/contracthub/headers';
import { Card, Screen, SecondaryButton, StatusBadge } from '@/components/contracthub/ui';
import { findContract } from '@/data/mock';
import { goBack, navigate } from '@/lib/navigate';

export default function ContractDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const contract = findContract(id);

  const confirmDelete = () =>
    Alert.alert('Xoá hợp đồng', `Bạn có chắc muốn xoá ${contract.name}?`, [
      { text: 'Huỷ', style: 'cancel' },
      { text: 'Xoá', style: 'destructive', onPress: () => goBack('/contracts') },
    ]);

  return (
    <Screen
      header={
        <View>
          <View className="border-b border-slate-200 bg-white px-4 pb-3 pt-3">
            <BackBar
              label="Danh sách hợp đồng"
              fallback="/contracts"
              right={
                <View className="flex-row items-center gap-1.5">
                  <Pressable accessibilityLabel="Chỉnh sửa" className="rounded-lg p-2 active:bg-slate-200">
                    <SquarePen size={16} color="#475569" />
                  </Pressable>
                  <Pressable accessibilityLabel="Xoá hợp đồng" onPress={confirmDelete} className="rounded-lg p-2 active:bg-rose-100">
                    <Trash2 size={16} color="#e11d48" />
                  </Pressable>
                </View>
              }
            />
            <View className="mt-2.5">
              <View className="flex-row items-center gap-2">
                <Text className="shrink text-xl font-bold leading-snug tracking-tight text-slate-900">{contract.name}</Text>
                <StatusBadge status={contract.status} />
              </View>
              <Text className="mt-1 text-xs text-slate-500">
                Mã {contract.code} • Cập nhật {contract.updatedAt}
              </Text>
            </View>
            <View className="mt-3 flex-row items-center gap-2">
              <SecondaryButton
                label="Thêm phiên bản"
                icon={Plus}
                onPress={() => navigate(`/contracts/${contract.id}/versions`)}
                className="flex-1 rounded-lg px-3 py-2"
              />
              <SecondaryButton label="Chỉnh sửa" icon={Pencil} className="rounded-lg px-3 py-2" />
            </View>
          </View>
          <ContractTabs active="overview" contractId={contract.id} />
        </View>
      }
      contentClassName="p-4 gap-4 pb-8">
      <View className="overflow-hidden rounded-2xl border border-blue-100 bg-white p-4 shadow-sm">
        <View className="flex-row items-start gap-3">
          <View className="h-10 w-10 items-center justify-center rounded-xl bg-brand-50">
            <Link2 size={20} color="#0052cc" />
          </View>
          <View className="flex-1">
            <Text className="text-sm font-semibold text-slate-900">Chuẩn bị quy trình ký</Text>
            <Text className="mt-1 text-xs leading-relaxed text-slate-600">
              Tài liệu đã sẵn sàng. Tiếp tục thêm người ký và kiểm tra điều kiện trước khi bắt đầu.
            </Text>
          </View>
        </View>
        <Pressable
          onPress={() => navigate(`/contracts/${contract.id}/signers`)}
          className="mt-3.5 flex-row items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 shadow shadow-blue-500/20 active:opacity-80">
          <Text className="text-xs font-semibold text-white">Thiết lập người ký</Text>
          <ArrowRight size={16} color="#fff" />
        </Pressable>
      </View>

      <Card>
        <Text className="text-sm font-bold text-slate-900">Tổng quan hợp đồng</Text>
        <Text className="mt-0.5 text-xs text-slate-500">Các mốc thời gian và đối tác được liên kết với hợp đồng.</Text>
        <View className="mt-3.5 gap-2.5">
          <View className="flex-row items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-3">
            <View className="rounded-lg border border-slate-200/60 bg-white p-2">
              <Users size={16} color="#64748b" />
            </View>
            <View>
              <Text className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Đối tác</Text>
              <Text className="mt-0.5 text-xs font-semibold text-slate-700">Chưa chọn đối tác</Text>
            </View>
          </View>
          <View className="flex-row items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-3">
            <View className="rounded-lg border border-slate-200/60 bg-white p-2">
              <CalendarDays size={16} color="#64748b" />
            </View>
            <View>
              <Text className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Ngày hiệu lực</Text>
              <Text className="mt-0.5 text-xs font-semibold text-slate-900">{contract.startDate}</Text>
            </View>
          </View>
          <View className="flex-row gap-2.5">
            <View className="flex-1 rounded-xl border border-slate-100 bg-slate-50/80 p-3">
              <View className="mb-1 flex-row items-center gap-1.5">
                <Clock size={14} color="#64748b" />
                <Text className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Ngày hết hạn</Text>
              </View>
              <Text className="text-xs font-semibold text-slate-900">{contract.endDate}</Text>
            </View>
            <View className="flex-1 rounded-xl border border-slate-100 bg-slate-50/80 p-3">
              <View className="mb-1 flex-row items-center gap-1.5">
                <Plus size={14} color="#64748b" />
                <Text className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Ngày tạo</Text>
              </View>
              <Text className="text-xs font-semibold text-slate-900">{contract.createdAt}</Text>
            </View>
          </View>
        </View>
      </Card>

      <Card>
        <Text className="text-sm font-bold text-slate-900">Thành phần hồ sơ</Text>
        <Text className="mt-0.5 text-xs text-slate-500">Mở nhanh tài liệu và phụ lục của hợp đồng.</Text>
        <View className="mt-3.5 gap-2.5">
          <Pressable
            onPress={() => navigate(`/contracts/${contract.id}/versions`)}
            className="flex-row items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3 active:bg-slate-100">
            <View className="flex-row items-center gap-3">
              <View className="h-8 w-8 items-center justify-center rounded-lg border border-blue-100 bg-blue-50">
                <FileText size={16} color="#0052cc" />
              </View>
              <View>
                <Text className="text-base font-bold leading-none text-slate-900">{contract.versions}</Text>
                <Text className="text-[11px] font-medium text-slate-500">Phiên bản</Text>
              </View>
            </View>
            <ChevronRight size={16} color="#94a3b8" />
          </Pressable>
          <Pressable
            onPress={() => navigate(`/contracts/${contract.id}/appendix`)}
            className="flex-row items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3 active:bg-slate-100">
            <View className="flex-row items-center gap-3">
              <View className="h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-100">
                <Copy size={16} color="#475569" />
              </View>
              <View>
                <Text className="text-base font-bold leading-none text-slate-900">{contract.appendices}</Text>
                <Text className="text-[11px] font-medium text-slate-500">Phụ lục</Text>
              </View>
            </View>
            <ChevronRight size={16} color="#94a3b8" />
          </Pressable>
        </View>
      </Card>
    </Screen>
  );
}
