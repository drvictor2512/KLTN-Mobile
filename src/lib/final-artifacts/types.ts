export type FinalArtifactTarget = 'contract' | 'appendix';
export interface SigningEvidence {
  id: string; signerId: string; fullName: string; email: string; signerRole: string | null;
  authorizationMethod: 'ACCOUNT_SESSION' | 'GUEST_OTP'; consentedAt: string; signedAt: string;
  sourceDocumentHash: string; signatureImageHash: string;
}
export interface FinalArtifact {
  id: string; targetType: 'CONTRACT' | 'APPENDIX'; contractId: string | null; appendixId: string | null;
  sourceFileHash: string; evidenceHash: string; fileUrl: string; fileHash: string;
  formatVersion: string; generatedAt: string; evidence: SigningEvidence[];
}
export interface FinalArtifactVerification {
  verified: boolean; finalArtifactId: string; anchorBatchId: string; fileHash: string; merkleRoot: string; txHash: string;
  checks: { fileHashMatchesAnchor: boolean; merkleProofValid: boolean; transactionConfirmed: boolean; onChainRootMatches: boolean };
}
