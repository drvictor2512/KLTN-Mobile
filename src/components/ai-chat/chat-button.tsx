import { Bot } from 'lucide-react-native';
import { SecondaryButton } from '@/components/contracthub/ui';
import { navigate } from '@/lib/navigate';
import type { AiChatDocumentRef } from '@/lib/ai-chat/types';

export function AiChatButton({ documentRef, documentLabel }: { documentRef: AiChatDocumentRef | null; documentLabel: string }) {
  if (!documentRef) return null;
  return <SecondaryButton icon={Bot} label="Hỏi AI" onPress={() => navigate('/ai-chat?' + new URLSearchParams({ ...documentRef, label: documentLabel }).toString())} />;
}
