export type AnchorStatus = 'PENDING' | 'SUBMITTED' | 'CONFIRMED' | 'FAILED';
export interface VersionAnchor {
  id: string; targetType: 'CONTRACT_VERSION'; contractVersionId: string; appendixId: null;
  merkleRoot: string; strategy: 'INDIVIDUAL' | 'FIXED_BATCH' | 'ADAPTIVE_BATCH'; status: AnchorStatus; itemCount: number;
  txHash: string | null; gasUsed: string | null; blockNumber: string | null;
  networkKey: string | null; chainId: string | null; contractAddress: string | null;
  deploymentId: string | null; executorAddress: string | null; walletNonce: string | null; onChainBatchId: string | null;
  requiredConfirmations: number; observedConfirmations: number; blockHash: string | null;
  failureCode: string | null; errorMessage: string | null; reconciliationAttempts: number;
  createdAt: string; broadcastAt: string | null; submittedAt: string | null;
  lastCheckedAt: string | null; nextCheckAt: string | null; confirmedAt: string | null;
}
export interface VersionVerification {
  verified: boolean; contractId: string; contractVersionId: string; anchorBatchId: string;
  fileHash: string; uploadedFileHash: string | null; merkleRoot: string; txHash: string;
  chainBatchId: string | null; chainTimestamp: string | null; executor: string | null;
  checks: {
    uploadedFileMatchesVersion: boolean | null; fileHashMatchesAnchor: boolean; merkleProofValid: boolean;
    transactionConfirmed: boolean; onChainRootMatches: boolean;
  };
}
