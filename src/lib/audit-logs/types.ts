import type { Page } from '@/lib/contracts/types';

export interface AuditLogActor {
  id: string;
  fullName: string;
  email: string;
}

export interface AuditLog {
  id: string;
  entityType: string;
  entityId: string;
  action: string;
  actorId: string | null;
  actorType: string;
  actor: AuditLogActor | null;
  metadata: unknown | null;
  createdAt: string;
}

export interface AuditLogListParams {
  page: number;
  limit: number;
}

export type PaginatedAuditLogs = Page<AuditLog>;
