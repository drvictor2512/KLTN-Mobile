import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { RefreshCw } from 'lucide-react-native';

import { Logo } from './brand';

export function SessionLoadingScreen() {
  return (
    <View className="flex-1 items-center justify-center bg-white px-6">
      <Logo size="lg" className="mb-6" />
      <ActivityIndicator color="#0052cc" size="large" />
      <Text className="mt-4 text-sm text-slate-500">Đang khôi phục phiên đăng nhập…</Text>
    </View>
  );
}

export function SessionErrorScreen({ onRetry }: { onRetry: () => void }) {
  return (
    <View className="flex-1 items-center justify-center bg-white px-6">
      <Logo size="lg" className="mb-6" />
      <Text className="text-center text-base font-bold text-slate-900">Không thể khôi phục phiên</Text>
      <Text className="mt-2 max-w-[280px] text-center text-xs leading-relaxed text-slate-500">
        Không thể kiểm tra phiên đăng nhập với máy chủ. Vui lòng kiểm tra kết nối và thử lại.
      </Text>
      <Pressable
        onPress={onRetry}
        className="mt-5 flex-row items-center gap-1.5 rounded-xl bg-brand px-4 py-2.5 shadow-sm active:opacity-80">
        <RefreshCw size={14} color="#fff" />
        <Text className="text-xs font-semibold text-white">Thử lại</Text>
      </Pressable>
    </View>
  );
}
