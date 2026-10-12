import { z } from 'zod';

import type {
  ContractExtractionResponse,
  StoredContractExtraction,
} from './types';

export const contractExtractionDisclaimer =
  'Thông tin do AI trích xuất chỉ dùng để hỗ trợ rà soát, không phải diễn giải pháp lý có giá trị quyết định. Hãy đối chiếu với tài liệu gốc.';

const nullableString = z.string().nullable();
const partySchema = z
  .object({
    name: z.string().min(1),
    role: nullableString,
    taxCode: nullableString,
    address: nullableString,
    representative: nullableString,
  })
  .strict();
const obligationSchema = z
  .object({
    party: nullableString,
    description: z.string().min(1),
    dueDate: nullableString,
  })
  .strict();
const sourceReferenceSchema = z
  .object({
    field: z.string().min(1).max(100),
    page: z.number().int().positive().nullable(),
    excerpt: z.string().min(1).max(300),
    confidence: z.enum(['LOW', 'MEDIUM', 'HIGH']),
  })
  .strict();
const dataSchema = z
  .object({
    documentTitle: nullableString,
    contractNumber: nullableString,
    contractType: nullableString,
    summary: nullableString,
    parties: z.array(partySchema),
    effectiveDate: nullableString,
    expiryDate: nullableString,
    signedDate: nullableString,
    currency: nullableString,
    totalValue: nullableString,
    paymentTerms: z.array(z.string()),
    keyTerms: z.array(z.string()),
    obligations: z.array(obligationSchema),
    terminationTerms: z.array(z.string()),
    governingLaw: nullableString,
    warnings: z.array(z.string()),
    sourceReferences: z.array(sourceReferenceSchema).max(50),
  })
  .strict();
const storedSchema = z
  .object({
    schemaVersion: z.literal('CONTRACT_EXTRACTION_V2'),
    sourceVersionId: z.string().min(1),
    sourceFileHash: z.string().regex(/^0x[0-9a-f]{64}$/),
    provider: z.literal('gemini'),
    model: z.string().min(1),
    extractedAt: z.string().datetime(),
    data: dataSchema,
  })
  .strict();
const responseSchema = storedSchema
  .extend({
    contractId: z.string().min(1),
    cached: z.boolean(),
    disclaimer: z.string().min(1),
  })
  .strict();

export function parseContractExtractionResponse(
  value: unknown,
): ContractExtractionResponse {
  return responseSchema.parse(value) as ContractExtractionResponse;
}

export function readStoredContractExtraction(
  value: unknown,
  contractId: string,
  versionId: string,
  fileHash: string,
): ContractExtractionResponse | null {
  const result = storedSchema.safeParse(value);
  if (!result.success) return null;
  const stored = result.data as StoredContractExtraction;
  if (
    stored.sourceVersionId !== versionId ||
    stored.sourceFileHash !== fileHash
  ) {
    return null;
  }
  return {
    contractId,
    ...stored,
    cached: true,
    disclaimer: contractExtractionDisclaimer,
  };
}
