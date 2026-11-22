export interface PdfSignatureCheck {
  fieldName: string | null;
  signerName: string | null;
  certificateSubject: string | null;
  certificateSerial: string | null;
  claimedSigningTime: string | null;
  timestampTime: string | null;
  timestampValid: boolean | null;
  integrityValid: boolean;
  chainTrusted: boolean;
  coversWholeDocument: boolean;
  error: string | null;
}
export interface PdfSignatureVerification {
  trustAnchorAvailable?: boolean;
  parsable: boolean;
  signatureCount: number;
  allSignaturesValid: boolean;
  modifiedAfterLastSignature: boolean;
  signatures: PdfSignatureCheck[];
  error: string | null;
}
