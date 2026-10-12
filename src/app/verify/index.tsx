import { useState } from 'react';
import { Text, View } from 'react-native';
import { ShieldCheck } from 'lucide-react-native';
import { Logo } from '@/components/contracthub/brand';
import { Card, Field, PrimaryButton, Screen, SecondaryButton } from '@/components/contracthub/ui';
import { readVerificationCode, verificationRoute } from '@/lib/qr/utils';
import { navigate } from '@/lib/navigate';

export default function VerificationEntryScreen() {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  return <Screen header={<View className="border-b border-slate-200 bg-white px-4 py-3"><Logo /></View>} contentClassName="gap-4 px-4 py-5">
    <Card className="gap-3"><Text className="text-lg font-bold text-slate-900">Xác minh tài liệu trên blockchain</Text><Text className="text-xs text-slate-500">Dán mã hoặc liên kết QR để kiểm tra tài liệu công khai. Không cần tài khoản ContractHub.</Text>
      <Field label="Mã hoặc liên kết xác minh" value={value} onChangeText={setValue} autoCapitalize="none" autoCorrect={false} placeholder="Dán liên kết QR..." />
      {error ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{error}</Text> : null}
      <PrimaryButton icon={ShieldCheck} label="Xác minh tài liệu" onPress={() => { try { const code = readVerificationCode(value); setError(''); navigate(verificationRoute(code)); } catch (cause) { setError(cause instanceof Error ? cause.message : 'Mã xác minh không hợp lệ.'); } }} />
      <SecondaryButton label="Đăng nhập" onPress={() => navigate('/login')} />
    </Card>
  </Screen>;
}
