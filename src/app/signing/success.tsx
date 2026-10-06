import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { CircleCheck, ExternalLink, RefreshCw, X } from 'lucide-react-native';

import { GuestShell } from '@/components/contracthub/guest-shell';
import { guestSession } from '@/data/mock';
import { replace } from '@/lib/navigate';

export default function SigningSuccessScreen() {
  const [toast, setToast] = useState(true);

  return (
    <GuestShell
      step={3}
      background="bg-[#f5f8fc]"
      topNotice={
        toast ? (
          <View className="bg-[#f5f8fc] px-4 py-2">
            <View className="flex-row items-center justify-between rounded-xl border border-[#a7f3d0] bg-[#ecfdf5] px-3.5 py-2.5 shadow-sm">
              <View className="flex-1 flex-row items-center gap-2">
                <CircleCheck size={16} color="#059669" />
                <Text className="text-xs font-medium text-[#065f46]">Đã ký tài liệu thành công.</Text>
              </View>
              <Pressable accessibilityLabel="Đóng thông báo" onPress={() => setToast(false)} className="ml-2">
                <X size={14} color="#047857" />
              </Pressable>
            </View>
          </View>
        ) : null
      }>
      <View className="items-center rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <View className="mb-3 h-12 w-12 items-center justify-center rounded-2xl border border-emerald-100 bg-emerald-50">
          <CircleCheck size={24} color="#059669" />
        </View>
        <Text className="text-base font-bold leading-tight text-slate-900">Đã ký tài liệu thành công</Text>
        <Text className="mb-4 mt-1 text-center text-xs text-slate-500">
          Lượt ký của <Text className="font-medium text-slate-700">Trần Thắng</Text> đã được ghi nhận an toàn.
        </Text>

        <View className="mb-5 w-full gap-2.5 rounded-xl border border-slate-200/70 bg-[#f8fafc] p-3">
          <View className="flex-row items-center justify-between">
            <Text className="text-xs text-slate-400">Loại tài liệu</Text>
            <Text className="text-xs font-semibold text-slate-800">Hợp đồng</Text>
          </View>
          <View className="gap-1 border-t border-slate-100 pt-1">
            <Text className="text-xs text-slate-400">Mã tài liệu</Text>
            <View className="rounded border border-slate-200 bg-white px-2 py-1">
              <Text selectable className="font-mono text-[11px] text-slate-700">
                {guestSession.documentId}
              </Text>
            </View>
          </View>
          <View className="flex-row items-center justify-between border-t border-slate-100 pt-1">
            <Text className="text-xs text-slate-400">Thời điểm ký</Text>
            <Text className="text-xs font-medium text-slate-700">{guestSession.signedAt}</Text>
          </View>
        </View>

        <View className="w-full gap-2.5">
          <Pressable className="flex-row items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 shadow-sm active:bg-slate-50">
            <Text className="text-xs font-medium text-slate-700">Xem ảnh chữ ký</Text>
            <ExternalLink size={14} color="#94a3b8" />
          </Pressable>
          <Pressable
            onPress={() => replace('/signing/enter-code')}
            className="flex-row items-center justify-center gap-2 rounded-xl px-4 py-2 active:opacity-70">
            <RefreshCw size={14} color="#94a3b8" />
            <Text className="text-xs text-slate-600">Dùng lời mời khác</Text>
          </Pressable>
        </View>
      </View>
    </GuestShell>
  );
}
