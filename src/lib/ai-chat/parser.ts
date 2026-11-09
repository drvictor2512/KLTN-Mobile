import { z } from 'zod';

import type { AiChatAnswer, AiChatThread } from './types';

const citationSchema = z
  .object({
    page: z.number().int().positive().nullable(),
    excerpt: z.string().min(1).max(1_000),
  })
  .strict();

const messageSchema = z
  .object({
    id: z.string().min(1),
    role: z.enum(['USER', 'ASSISTANT']),
    content: z.string(),
    found: z.boolean().nullable(),
    citations: z.array(citationSchema).max(20),
    createdAt: z.string().datetime(),
  })
  .strict();

const threadSchema = z
  .object({
    conversationId: z.string().min(1).nullable(),
    canAsk: z.boolean(),
    readOnlyReason: z.enum(['ARCHIVED']).nullable(),
    messages: z.array(messageSchema).max(1_000),
    disclaimer: z.string(),
  })
  .strict();

const answerSchema = z
  .object({
    conversationId: z.string().min(1),
    userMessage: messageSchema,
    assistantMessage: messageSchema,
    disclaimer: z.string(),
  })
  .strict();

export function parseAiChatThread(value: unknown): AiChatThread {
  return threadSchema.parse(value);
}

export function parseAiChatAnswer(value: unknown): AiChatAnswer {
  return answerSchema.parse(value);
}
