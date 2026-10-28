import { Pressable, Text, View } from 'react-native';
import { Logo } from './brand';
import { PublicBackButton } from './public-back-button';
import { navigate } from '@/lib/navigate';
import { useAuth } from '@/lib/auth/auth-context';

export function PublicVerificationHeader({ fallback, disabled = false, showLogin = false }: {
  fallback?: string; disabled?: boolean; showLogin?: boolean;
}) {
  const { status } = useAuth();
  const authenticated = status === 'authenticated';
  return <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#e2e8f0', backgroundColor: '#fff' }}>
    <View style={{ flexShrink: 0 }}><PublicBackButton fallback={fallback ?? (authenticated ? '/to-sign' : '/login')} disabled={disabled} /></View>
    <View style={{ flex: 1, minWidth: 0 }}><Logo size="sm" compact /></View>
    {showLogin && status === 'unauthenticated' ? <Pressable accessibilityRole="button" accessibilityLabel="Đăng nhập" accessibilityState={{ disabled }} disabled={disabled} onPress={() => navigate('/login')}
      style={({ pressed }) => ({ flexShrink: 0, minHeight: 40, paddingHorizontal: 12, paddingVertical: 8, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 12, backgroundColor: pressed ? '#f8fafc' : '#fff', opacity: disabled ? 0.5 : 1 })}>
      <Text numberOfLines={1} style={{ fontSize: 12, fontWeight: '600', color: '#334155', textAlign: 'center', includeFontPadding: false }}>Đăng nhập</Text>
    </Pressable> : null}
  </View>;
}
