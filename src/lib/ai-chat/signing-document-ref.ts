import type { AiChatDocumentRef } from './types';

interface SigningDocumentLike {
  type: 'CONTRACT' | 'APPENDIX';
  id: string;
  contractId: string;
  versionId: string | null;
}

/**
 * Maps the frozen document a signer was asked to sign onto the AI chat target.
 * Returns null when no frozen document exists, so the chat entry is not shown.
 */
export function getSigningDocumentChatRef(
  document: SigningDocumentLike | null | undefined,
): AiChatDocumentRef | null {
  if (!document) return null;
  if (document.type === 'APPENDIX') {
    return {
      contractId: document.contractId,
      documentType: 'APPENDIX',
      documentId: document.id,
    };
  }
  if (!document.versionId) return null;
  return {
    contractId: document.contractId,
    documentType: 'CONTRACT_VERSION',
    documentId: document.versionId,
  };
}
