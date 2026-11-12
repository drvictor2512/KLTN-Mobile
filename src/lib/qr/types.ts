import type { BlockchainVerificationMetadata } from '@/lib/blockchain/types';
import type { PdfSignatureVerification } from '@/lib/digital-signature/types';
import { z } from 'zod';
const targetSchema = z.enum(['CONTRACT_VERSION', 'APPENDIX', 'FINAL_ARTIFACT']);
export const issuedVerificationSchema = z.object({
  targetType: targetSchema, verificationCode: z.string().regex(/^[A-Za-z0-9_-]{43}$/),
  verificationPath: z.string(), issuedAt: z.string().datetime(), revision: z.number().int().positive(),
});
export const qrPublicationSchema = z.object({
  targetType: targetSchema, status: z.enum(['NOT_ISSUED', 'ACTIVE', 'REVOKED']),
  revision: z.number().int().positive().nullable(), issuedAt: z.string().datetime().nullable(), revokedAt: z.string().datetime().nullable(),
  verificationCode: z.string().regex(/^[A-Za-z0-9_-]{43}$/).nullable(), verificationPath: z.string().nullable(), legacyLinkActive: z.boolean(),
});
export type QrPublication = z.infer<typeof qrPublicationSchema>;
export interface IssuedVerification {
  targetType: 'CONTRACT_VERSION' | 'APPENDIX' | 'FINAL_ARTIFACT'; verificationCode: string; verificationPath: string; issuedAt: string; revision: number;
}
export interface PublicVerification extends BlockchainVerificationMetadata {
  pdfSignatures?: PdfSignatureVerification | null;
  verified: boolean; targetType: IssuedVerification['targetType'];
  contractCode: string; documentCode: string; title: string; versionNumber: number | null;
  fileHash: string; uploadedFileHash: string | null; merkleRoot: string; txHash: string;
  chainBatchId: string | null; chainTimestamp: string | null; executor: string | null;
  checks: {
    uploadedFileMatchesDocument: boolean | null; fileHashMatchesAnchor: boolean; merkleProofValid: boolean;
    transactionConfirmed: boolean; onChainRootMatches: boolean | null;
    pdfSignaturesValid?: boolean | null;
  };
}
