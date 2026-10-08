export interface Partner {
  id: string;
  ownerId: string;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PartnerListParams {
  page: number;
  limit: number;
  search?: string;
}

export interface PaginatedPartners {
  data: Partner[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface CreatePartnerPayload {
  name: string;
  email?: string;
  phone?: string;
  address?: string;
}

export interface UpdatePartnerPayload {
  name?: string;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
}
