export type SignerStatus = 'PENDING' | 'OTP_VERIFIED' | 'SIGNED' | 'DECLINED' | 'EXPIRED' | 'CANCELLED';
export interface Signer {
  declinedAt?: string | null; declineReason?: string | null;
  id: string; contractId: string; appendixId: string | null; userId: string | null;
  fullName: string; email: string; signerRole: string | null; status: SignerStatus;
  signatureImageUrl: string | null; signedAt: string | null;
  invitationDeliveryStatus: 'NOT_REQUIRED' | 'NOT_SENT' | 'PENDING' | 'SENT' | 'FAILED';
  invitationDeliveryAttempts: number; invitationDeliveryError: string | null;
  invitationExpiresAt: string | null; documentViewedAt: string | null; viewedDocumentHash: string | null;
  createdAt: string; updatedAt: string;
}
export interface SigningDocument {
  type: 'CONTRACT' | 'APPENDIX'; id: string; contractId: string;
  contractCode: string; contractTitle: string; code: string; title: string;
  versionId: string | null; versionNumber: number | null; fileHash: string;
}
export interface SigningAssignment extends Signer {
  canViewDocument?: boolean; documentStatus?: string | null; closureReason?: string | null;
  document: SigningDocument | null; canSign: boolean;
  assignmentState: 'CONFIGURED' | 'OPEN' | 'SIGNED' | 'DECLINED' | 'EXPIRED' | 'UNAVAILABLE';
  canSignReason: string | null;
}
export interface SigningListParams { page: number; limit: number; status?: SignerStatus }
export interface AssignmentPage { data: SigningAssignment[]; page: number; limit: number; total: number; totalPages: number }
export interface SigningSummary { total: number; pending: number; signed: number }
export interface CreateSignerPayload { fullName: string; email: string; signerRole?: string }
export interface Invitation {
  invitationToken: string; invitationExpiresAt: string;
  invitationDeliveryStatus: Signer['invitationDeliveryStatus'];
}
export interface CreateSignerResponse extends Partial<Invitation> { signer: Signer }
export interface OtpChallenge { expiresAt: string; developmentOtp?: string }
export interface GuestSigningAuthorization {
  guestSigningToken: string; expiresAt: string; signerId: string;
  contractId: string; appendixId: string | null; document: SigningDocument;
}
export type LoadedSigningDocument =
  | { platform: 'web'; blob: Blob; mimeType: string }
  | { platform: 'native'; bytes: ArrayBuffer; mimeType: string };

