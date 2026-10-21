import type { BlockchainVerificationMetadata } from '@/lib/blockchain/types';
export interface IssuedVerification {
  targetType: 'CONTRACT_VERSION' | 'APPENDIX' | 'FINAL_ARTIFACT'; verificationCode: string; verificationPath: string; issuedAt: string;
}
export interface PublicVerification extends BlockchainVerificationMetadata {
  verified: boolean; targetType: IssuedVerification['targetType'];
  contractCode: string; documentCode: string; title: string; versionNumber: number | null;
  fileHash: string; uploadedFileHash: string | null; merkleRoot: string; txHash: string;
  chainBatchId: string | null; chainTimestamp: string | null; executor: string | null;
  checks: {
    uploadedFileMatchesDocument: boolean | null; fileHashMatchesAnchor: boolean; merkleProofValid: boolean;
    transactionConfirmed: boolean; onChainRootMatches: boolean | null;
  };
}
