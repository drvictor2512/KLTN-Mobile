import { Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/contracthub/ui';
import { PublicVerificationHeader } from '@/components/contracthub/public-verification-header';
import { AiChatPanel } from '@/components/ai-chat/chat-panel';
import { useAuth } from '@/lib/auth/auth-context';
import { chatRefSchema } from '@/lib/ai-chat/api';

export default function AiChatScreen() {
  const params = useLocalSearchParams();
  const { user } = useAuth();
  const parsed = chatRefSchema.safeParse(params);
  return <Screen header={<PublicVerificationHeader />} contentClassName="gap-4 px-4 py-4">
    {parsed.success && user ? <AiChatPanel key={[user.id, parsed.data.contractId, parsed.data.documentType, parsed.data.documentId].join(':')} documentRef={parsed.data} documentLabel={typeof params.label === 'string' ? params.label : 'tài liệu'} /> : <Text accessibilityRole="alert" className="text-sm text-rose-600">Đường dẫn hỏi đáp AI không hợp lệ.</Text>}
  </Screen>;
}
