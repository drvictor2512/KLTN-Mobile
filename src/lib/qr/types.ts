export interface IssuedVerification {
  targetType: 'CONTRACT_VERSION' | 'APPENDIX'; verificationCode: string; verificationPath: string; issuedAt: string;
}
export interface PublicVerification {
  verified: boolean; targetType: 'CONTRACT_VERSION' | 'APPENDIX';
  contractCode: string; documentCode: string; title: string; versionNumber: number | null;
  fileHash: string; uploadedFileHash: string | null; merkleRoot: string; txHash: string;
  chainBatchId: string | null; chainTimestamp: string | null; executor: string | null;
  checks: {
    uploadedFileMatchesDocument: boolean | null; fileHashMatchesAnchor: boolean; merkleProofValid: boolean;
    transactionConfirmed: boolean; onChainRootMatches: boolean;
  };
}
