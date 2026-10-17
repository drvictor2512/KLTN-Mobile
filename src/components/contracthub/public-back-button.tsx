import { Pressable } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { goBack } from '@/lib/navigate';

export function PublicBackButton({ fallback = '/login', disabled = false, onPress }: {
  fallback?: string; disabled?: boolean; onPress?: () => void;
}) {
  return <Pressable accessibilityRole="button" accessibilityLabel="Quay lại" disabled={disabled} hitSlop={8} onPress={() => { if (!disabled) { if (onPress) onPress(); else goBack(fallback); } }} className={`h-10 w-10 items-center justify-center rounded-xl active:bg-slate-100 ${disabled ? 'opacity-40' : ''}`}>
    <ChevronLeft size={22} color="#475569" />
  </Pressable>;
}
