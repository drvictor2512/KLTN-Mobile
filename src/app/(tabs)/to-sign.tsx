import { Pressable, Text, View } from 'react-native';
import { FileCheck, FileText, Info, PenLine, RefreshCw } from 'lucide-react-native';

import { MainHeader } from '@/components/contracthub/headers';
import { Screen } from '@/components/contracthub/ui';

const metrics = [
  { label: 'Tổng', unit: 'lượt ký', icon: FileText },
  { label: 'Chờ ký', unit: 'đang chờ', icon: PenLine },
  { label: 'Đã ký', unit: 'hoàn tất', icon: FileCheck },
] as const;

export default function ToSignScreen() {
  return (
    <Screen header={<MainHeader variant="to-sign" />} contentClassName="px-4 pt-4 pb-6 gap-4">
      <View>
        <Text className="text-xl font-bold tracking-tight text-slate-900">Tài liệu cần ký</Text>
        <Text className="mt-1 text-xs leading-relaxed text-slate-500">
          Xem các lượt ký được giao cho bạn và ưu tiên xử lý những tài liệu đang chờ xác nhận.
        </Text>
      </View>

      <View className="flex-row items-start gap-2.5 rounded-xl border border-[#d2e5f8] bg-[#edf5fd] p-3.5">
        <View className="mt-0.5">
          <Info size={16} color="#1976d2" />
        </View>
        <View className="flex-1 gap-1">
          <Text className="text-xs font-semibold leading-tight text-slate-900">Thông tin hiển thị</Text>
          <Text className="text-[11.5px] leading-snug text-slate-600">
            Mỗi lượt ký hiển thị mã, tên, phiên bản và hash của tài liệu đã được đóng băng. Hãy đối chiếu các thông tin
            này trước khi ký.
          </Text>
        </View>
      </View>

      <View className="flex-row gap-2">
        {metrics.map(({ label, unit, icon: Icon }) => (
          <View
            key={label}
            className="min-h-[92px] flex-1 justify-between rounded-xl border border-slate-200/90 bg-white p-3 shadow-sm">
            <View className="flex-row items-start justify-between">
              <Text numberOfLines={1} className="text-[11px] font-medium text-slate-600">
                {label}
              </Text>
              <View className="h-6 w-6 items-center justify-center rounded-full bg-blue-50">
                <Icon size={14} color="#2563eb" />
              </View>
            </View>
            <View>
              <Text className="text-xl font-bold leading-none text-slate-900">0</Text>
              <Text className="text-[9.5px] font-medium text-slate-400">{unit}</Text>
            </View>
          </View>
        ))}
      </View>

      <View className="min-h-[260px] items-center justify-center rounded-2xl border border-slate-200/90 bg-white p-8 shadow-sm">
        <View className="mb-4 h-14 w-14 items-center justify-center rounded-full border border-blue-100 bg-blue-50/80 shadow-sm">
          <FileCheck size={28} color="#2563eb" />
        </View>
        <Text className="text-base font-semibold tracking-tight text-slate-800">Không có tài liệu cần ký</Text>
        <Text className="mt-1.5 max-w-[240px] text-center text-xs leading-relaxed text-slate-500">
          Hiện chưa có lượt ký nào được giao cho tài khoản của bạn.
        </Text>
        <Pressable className="mt-5 flex-row items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 active:bg-slate-100">
          <RefreshCw size={14} color="#94a3b8" />
          <Text className="text-xs font-medium text-slate-600">Làm mới danh sách</Text>
        </Pressable>
      </View>
    </Screen>
  );
}
