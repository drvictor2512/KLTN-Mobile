import { z } from 'zod';
import { apiClient } from '@/lib/api/api-client';
import { parseAiChatAnswer, parseAiChatThread } from './parser';
import { aiChatQuestionMaxLength, type AiChatDocumentRef } from './types';

export const chatRefSchema = z.object({
  contractId: z.string().uuid(), documentId: z.string().uuid(),
  documentType: z.enum(['CONTRACT_VERSION', 'APPENDIX']),
});
export async function getAiChatThread(ref: AiChatDocumentRef, signal?: AbortSignal) {
  const { data } = await apiClient.get('/ai/chat/thread', { params: chatRefSchema.parse(ref), signal });
  return parseAiChatThread(data);
}
export async function askAiChat(ref: AiChatDocumentRef, content: string, signal?: AbortSignal) {
  const question = content.trim();
  if (!question || question.length > aiChatQuestionMaxLength) throw new Error('Câu hỏi phải có từ 1 đến 2.000 ký tự.');
  const { data } = await apiClient.post('/ai/chat/messages', { ...chatRefSchema.parse(ref), content: question }, { signal, timeout: 90000 });
  const answer = parseAiChatAnswer(data);
  if (answer.userMessage.role !== 'USER' || answer.assistantMessage.role !== 'ASSISTANT') throw new Error('Phản hồi hội thoại không hợp lệ.');
  return answer;
}
export async function clearAiChatThread(ref: AiChatDocumentRef, signal?: AbortSignal) {
  await apiClient.delete('/ai/chat/thread', { params: chatRefSchema.parse(ref), signal });
}
