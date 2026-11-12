import type { BlockchainVerificationMetadata } from '@/lib/blockchain/types';
import type { PdfSignatureVerification } from '@/lib/digital-signature/types';
export const PADES_FORMAT_VERSION = 'PADES_V1';
export type FinalArtifactTarget = 'contract' | 'appendix';
export interface SigningEvidence {
  id: string; signerId: string; fullName: string; email: string; signerRole: string | null;
  authorizationMethod: 'ACCOUNT_SESSION' | 'GUEST_OTP'; consentedAt: string; signedAt: string;
  sourceDocumentHash: string; signatureImageHash: string;
  certificateSerial?: string | null; padesLevel?: string | null; timestampAt?: string | null;
  ipAddress: string | null; userAgent: string | null;
}
export interface FinalArtifact {
  id: string; targetType: 'CONTRACT' | 'APPENDIX'; contractId: string | null; appendixId: string | null;
  sourceFileHash: string; evidenceHash: string; fileUrl: string; fileHash: string;
  formatVersion: string; generatedAt: string; evidence: SigningEvidence[];
}
export interface FinalArtifactVerification extends BlockchainVerificationMetadata {
  verified: boolean; finalArtifactId: string; anchorBatchId: string; fileHash: string; merkleRoot: string; txHash: string;
  targetType: 'CONTRACT' | 'APPENDIX'; documentId: string; uploadedFileHash: string | null;
  chainBatchId: string | null; chainTimestamp: string | null; executor: string | null;
  checks: { uploadedFileMatchesArtifact: boolean | null; fileHashMatchesAnchor: boolean; merkleProofValid: boolean; transactionConfirmed: boolean; onChainRootMatches: boolean | null; pdfSignaturesValid?: boolean | null };
  pdfSignatures?: PdfSignatureVerification | null;
}
