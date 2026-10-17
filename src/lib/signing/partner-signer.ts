import { ApiError } from '@/lib/api/api-error';
import type { Partner } from '@/lib/contracts/types';
import { createContractSigner, listContractSigners } from './api';
import { signerSchema } from './utils';
import type { CreateSignerResponse, Signer } from './types';

export function partnerSignerPayload(partner: Partner) {
  return signerSchema.safeParse({ fullName: partner.name, email: partner.email ?? '', signerRole: 'Đối tác' });
}

export function findPartnerSigner(signers: Signer[], partner: Partner) {
  const email = partner.email?.trim().toLowerCase();
  return email ? signers.find(signer => !signer.appendixId && signer.email.trim().toLowerCase() === email) : undefined;
}

export async function ensureContractPartnerSigner(contractId: string, partner: Partner): Promise<CreateSignerResponse> {
  const parsed = partnerSignerPayload(partner);
  if (!parsed.success) throw new Error('Đối tác cần có tên và email hợp lệ để được thêm vào người ký.');
  const existing = findPartnerSigner(await listContractSigners(contractId), partner);
  if (existing) return { signer: existing };
  try {
    return await createContractSigner(contractId, parsed.data);
  } catch (error) {
    // Another client or the server may have already added this email.
    if (error instanceof ApiError && error.code === 'SIGNER_ALREADY_EXISTS') {
      const signer = findPartnerSigner(await listContractSigners(contractId), partner);
      if (signer) return { signer };
    }
    throw error;
  }
}
