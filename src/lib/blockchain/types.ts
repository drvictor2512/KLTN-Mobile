export type AnchorStatus = 'PENDING' | 'SUBMITTED' | 'CONFIRMED' | 'FAILED';
interface AnchorBase {
  isCurrentDeployment?: boolean;
  id: string; finalArtifactId: string | null;
  merkleRoot: string; strategy: 'INDIVIDUAL' | 'FIXED_BATCH' | 'ADAPTIVE_BATCH'; status: AnchorStatus; itemCount: number;
  txHash: string | null; gasUsed: string | null; blockNumber: string | null;
  networkKey: string | null; chainId: string | null; contractAddress: string | null;
  deploymentId: string | null; executorAddress: string | null; walletNonce: string | null; onChainBatchId: string | null;
  requiredConfirmations: number; observedConfirmations: number; blockHash: string | null;
  failureCode: string | null; errorMessage: string | null; reconciliationAttempts: number;
  createdAt: string; broadcastAt: string | null; submittedAt: string | null;
  lastCheckedAt: string | null; nextCheckAt: string | null; confirmedAt: string | null;
}
export type BlockchainVerificationStatus = 'VERIFIED' | 'TRANSACTION_NOT_FOUND' | 'NETWORK_MISMATCH' | 'DEPLOYMENT_MISMATCH' | 'TRANSACTION_REVERTED' | 'PENDING_CONFIRMATIONS' | 'EVIDENCE_MISMATCH';
export interface BlockchainVerificationMetadata {
  blockchainStatus: BlockchainVerificationStatus;
  chainId: string | null; configuredChainId: string | null; contractAddress: string | null;
}
export interface VersionVerification extends BlockchainVerificationMetadata {
  verified: boolean; contractId: string; contractVersionId: string; anchorBatchId: string;
  fileHash: string; uploadedFileHash: string | null; merkleRoot: string; txHash: string;
  chainBatchId: string | null; chainTimestamp: string | null; executor: string | null;
  checks: {
    uploadedFileMatchesVersion: boolean | null; fileHashMatchesAnchor: boolean; merkleProofValid: boolean;
    transactionConfirmed: boolean; onChainRootMatches: boolean | null;
  };
}

export type VersionAnchor = AnchorBase & { targetType: 'CONTRACT_VERSION'; contractVersionId: string; appendixId: null };
export type AppendixAnchor = AnchorBase & { targetType: 'APPENDIX'; contractVersionId: null; appendixId: string };
export type DocumentAnchor = VersionAnchor | AppendixAnchor;
export interface AppendixVerification extends Omit<VersionVerification, 'contractVersionId' | 'checks'> {
  appendixId: string;
  checks: Omit<VersionVerification['checks'], 'uploadedFileMatchesVersion'> & { uploadedFileMatchesAppendix: boolean | null };
}
export type DocumentVerification = VersionVerification | AppendixVerification;
