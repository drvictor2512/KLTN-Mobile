import { ActivityIndicator, Text, View } from 'react-native';
import { Screen, SecondaryButton } from './ui';
import { BackBar } from './headers';
export function ContractApiState({ error, retry, fallback = '/contracts' }: { error?: string; retry: () => void; fallback?: string }) {
  return <Screen header={<View className="px-4 py-3"><BackBar label="Quay lại" fallback={fallback} /></View>}>
    {error ? <View className="gap-3"><Text className="text-xs text-rose-600">{error}</Text><SecondaryButton label="Thử lại" onPress={retry} /></View> : <ActivityIndicator color="#0052cc" />}
  </Screen>;
}

