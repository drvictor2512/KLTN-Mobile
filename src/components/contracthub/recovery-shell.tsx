import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Logo } from './brand';
import { PublicBackButton } from './public-back-button';

export function RecoveryShell({ title, children, busy }: { title: string; children: ReactNode; busy?: boolean }) {
  const insets = useSafeAreaInsets();
  return <KeyboardAvoidingView className="flex-1 bg-[#071329]" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24, paddingHorizontal: 20 }}>
      <View className="mb-5 rounded-xl bg-white p-3"><Logo /></View>
      <View className="gap-4 rounded-3xl bg-white p-6"><PublicBackButton fallback="/login" disabled={busy} /><Text className="text-2xl font-bold text-slate-900">{title}</Text>{children}</View>
    </ScrollView>
  </KeyboardAvoidingView>;
}
