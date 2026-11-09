export const aiChatDocumentTypes = ['CONTRACT_VERSION', 'APPENDIX'] as const;
export type AiChatDocumentType = (typeof aiChatDocumentTypes)[number];

export interface AiChatDocumentRef {
  contractId: string;
  documentType: AiChatDocumentType;
  documentId: string;
}

export interface AiChatCitation {
  page: number | null;
  excerpt: string;
}

export interface AiChatMessage {
  id: string;
  role: 'USER' | 'ASSISTANT';
  content: string;
  found: boolean | null;
  citations: AiChatCitation[];
  createdAt: string;
}

export interface AiChatThread {
  conversationId: string | null;
  canAsk: boolean;
  readOnlyReason: 'ARCHIVED' | null;
  messages: AiChatMessage[];
  disclaimer: string;
}

export interface AiChatAnswer {
  conversationId: string;
  userMessage: AiChatMessage;
  assistantMessage: AiChatMessage;
  disclaimer: string;
}

export const aiChatQuestionMaxLength = 2_000;
