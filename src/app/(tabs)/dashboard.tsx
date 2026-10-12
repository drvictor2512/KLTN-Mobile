import { Pressable, Text, View } from 'react-native';
import { ArrowRight, Building2, ChevronRight, FileText, PenLine, Plus, ShieldCheck, UserPlus } from 'lucide-react-native';

import { MainHeader } from '@/components/contracthub/headers';
import { IconTile, Screen } from '@/components/contracthub/ui';
import { useAuth } from '@/lib/auth/auth-context';
import { navigate } from '@/lib/navigate';

const cardClass = 'rounded-2xl border border-slate-200/80 bg-white shadow-sm';

export default function DashboardScreen() {
  const { user } = useAuth();
  const firstName = user?.fullName ?? 'bạn';

  return (
    <Screen header={<MainHeader variant="dashboard" />} contentClassName="px-4 pt-4 pb-6 gap-4">
      <View className="pt-1">
        <Text className="text-[10.5px] font-bold uppercase tracking-wider text-brand">KHÔNG GIAN LÀM VIỆC</Text>
        <Text className="mt-1 text-xl font-bold text-slate-900">Xin chào, {firstName}</Text>
        <Text className="mt-1 text-xs leading-relaxed text-slate-500">
          Theo dõi công việc đang diễn ra và bắt đầu nhanh các thao tác thường dùng.
        </Text>
      </View>

      <View className="overflow-hidden rounded-2xl bg-[#1051cd] p-5 shadow-lg shadow-blue-600/20">
        <View className="absolute -bottom-8 -right-8 h-36 w-36 rounded-full bg-blue-400/20" />
        <View className="mb-3 flex-row items-center gap-1.5 self-start rounded-full border border-white/20 bg-white/15 px-2.5 py-1">
          <ShieldCheck size={14} color="#fff" />
          <Text className="text-[11px] font-medium text-blue-50">Không gian được bảo vệ</Text>
        </View>
        <Text className="text-base font-bold leading-snug tracking-tight text-white">
          Bắt đầu từ hợp đồng quan trọng nhất
        </Text>
        <Text className="mt-1.5 text-[12px] leading-relaxed text-blue-100/90">
          Tạo bản nháp, thêm tài liệu và chuẩn bị người ký trong một quy trình rõ ràng.
        </Text>
        <View className="mt-4 pt-1">
          <Pressable
            onPress={() => navigate('/contracts/create')}
            className="flex-row items-center justify-center gap-1.5 self-start rounded-full bg-white px-4 py-2.5 shadow-sm active:opacity-80">
            <Text className="text-xs font-semibold text-brand">Tạo hợp đồng mới</Text>
            <ArrowRight size={14} color="#0052cc" />
          </Pressable>
        </View>
      </View>

      <View className="gap-3">
        <View className={`${cardClass} p-4`}>
          <View className="flex-row items-start justify-between">
            <View>
              <Text className="text-xs font-medium text-slate-600">Hợp đồng do bạn tạo</Text>
              <Text className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">0</Text>
            </View>
            <IconTile icon={FileText} />
          </View>
          <Text className="mt-2 text-[11px] text-slate-500">Tổng số hợp đồng thuộc tài khoản hiện tại.</Text>
          <View className="mt-3 border-t border-slate-100 pt-3">
            <Pressable onPress={() => navigate('/contracts')}>
              <Text className="text-xs font-semibold text-brand">Mở danh sách</Text>
            </Pressable>
          </View>
        </View>

        <View className="flex-row gap-3">
          <View className={`${cardClass} flex-1 justify-between p-3.5`}>
            <View>
              <View className="flex-row items-start justify-between">
                <Text className="text-xs font-medium text-slate-600">Đối tác</Text>
                <IconTile icon={Building2} tone="sky" size="sm" />
              </View>
              <Text className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">0</Text>
              <Text numberOfLines={2} className="mt-1 text-[10px] text-slate-400">
                Các bên liên quan đã lưu trong danh bạ.
              </Text>
            </View>
            <View className="mt-3 border-t border-slate-100 pt-2">
              <Pressable onPress={() => navigate('/partners')}>
                <Text className="text-[11px] font-semibold text-brand">Xem danh bạ</Text>
              </Pressable>
            </View>
          </View>
          <View className={`${cardClass} flex-1 justify-between p-3.5`}>
            <View>
              <View className="flex-row items-start justify-between">
                <Text className="text-xs font-medium text-slate-600">Đang chờ ký</Text>
                <IconTile icon={PenLine} tone="amber" size="sm" />
              </View>
              <Text className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">0</Text>
              <Text numberOfLines={2} className="mt-1 text-[10px] text-slate-400">
                Lượt ký đang chờ tài khoản xử lý.
              </Text>
            </View>
            <View className="mt-3 border-t border-slate-100 pt-2">
              <Pressable onPress={() => navigate('/to-sign')}>
                <Text className="text-[11px] font-semibold text-brand">Xem việc cần làm</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </View>

      <View className={`${cardClass} p-4`}>
        <View className="flex-row items-center justify-between pb-3">
          <View className="flex-1 pr-2">
            <Text className="text-xs font-bold text-slate-900">Hợp đồng gần đây</Text>
            <Text className="mt-0.5 text-[10.5px] text-slate-400">Tối đa 5 hợp đồng được tạo gần nhất</Text>
          </View>
          <Pressable
            onPress={() => navigate('/contracts')}
            className="flex-row items-center gap-1 rounded-md bg-slate-100 px-2 py-1 active:bg-slate-200">
            <Text className="text-[11px] font-medium text-slate-600">Xem tất cả</Text>
            <ChevronRight size={12} color="#94a3b8" />
          </Pressable>
        </View>
        <View className="items-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-5">
          <View className="mb-2.5 h-10 w-10 items-center justify-center rounded-full bg-blue-50">
            <FileText size={20} color="#1b6bf2" />
          </View>
          <Text className="text-xs font-bold text-slate-800">Chưa có hợp đồng</Text>
          <Text className="mt-1 max-w-[220px] text-center text-[11px] text-slate-400">
            Tạo bản nháp đầu tiên để bắt đầu quy trình tài liệu.
          </Text>
          <Pressable
            onPress={() => navigate('/contracts/create')}
            className="mt-3.5 flex-row items-center gap-1 rounded-lg bg-brand px-4 py-2 shadow-sm active:opacity-80">
            <Plus size={14} color="#fff" />
            <Text className="text-xs font-medium text-white">Tạo hợp đồng</Text>
          </Pressable>
        </View>
      </View>

      <View className={`${cardClass} gap-3 p-4`}>
        <View>
          <Text className="text-xs font-bold text-slate-900">Thao tác nhanh</Text>
          <Text className="mt-0.5 text-[10.5px] text-slate-400">
            Bắt đầu công việc thường dùng mà không cần tìm trong menu.
          </Text>
        </View>
        <View className="gap-2 pt-1">
          <Pressable
            onPress={() => navigate('/contracts/create')}
            className="flex-row items-center justify-between rounded-xl border border-slate-100 p-3 active:bg-blue-50/30">
            <View className="flex-row items-center gap-3">
              <IconTile icon={FileText} size="sm" />
              <View>
                <Text className="text-xs font-semibold text-slate-800">Tạo hợp đồng</Text>
                <Text className="text-[10.5px] text-slate-400">Bắt đầu một bản nháp mới.</Text>
              </View>
            </View>
            <ChevronRight size={16} color="#94a3b8" />
          </Pressable>
          <Pressable
            onPress={() => navigate('/partners/add')}
            className="flex-row items-center justify-between rounded-xl border border-slate-100 p-3 active:bg-blue-50/30">
            <View className="flex-row items-center gap-3">
              <IconTile icon={UserPlus} tone="sky" size="sm" />
              <View>
                <Text className="text-xs font-semibold text-slate-800">Thêm đối tác</Text>
                <Text className="text-[10.5px] text-slate-400">Lưu thông tin bên liên quan.</Text>
              </View>
            </View>
            <ChevronRight size={16} color="#94a3b8" />
          </Pressable>
        </View>
      </View>
      {user?.role === 'ADMIN' ? <View className={`${cardClass} gap-3 p-4`}>
        <Text className="text-xs font-bold text-slate-900">Quản trị</Text>
        <Pressable onPress={() => navigate('/admin/users')} className="flex-row items-center justify-between rounded-xl border border-slate-100 p-3 active:bg-blue-50/30">
          <View className="flex-1 flex-row items-center gap-3"><IconTile icon={ShieldCheck} size="sm" /><View className="flex-1"><Text className="text-xs font-semibold text-slate-800">Quản lý người dùng</Text><Text className="text-[10.5px] text-slate-400">Xem tài khoản và cập nhật quyền quản trị.</Text></View></View><ChevronRight size={16} color="#94a3b8" />
        </Pressable>
      </View> : null}
    </Screen>
  );
}
