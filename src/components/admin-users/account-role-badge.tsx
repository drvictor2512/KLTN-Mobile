import { Text, View } from 'react-native';
import { getRoleLabel } from '@/lib/auth/user-display';
import type { UserRole } from '@/lib/auth/types';

export function AccountRoleBadge({ role }: { role: UserRole }) {
  return <View className={`self-start rounded-full border px-2.5 py-1 ${role === 'ADMIN' ? 'border-blue-200 bg-blue-50' : 'border-slate-200 bg-slate-50'}`}><Text className={`text-[11px] font-semibold ${role === 'ADMIN' ? 'text-brand' : 'text-slate-600'}`}>{getRoleLabel(role)}</Text></View>;
}
