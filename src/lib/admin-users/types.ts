import type { UserRole } from '@/lib/auth/types';
import type { Page } from '@/lib/contracts/types';

export interface AdminUser {
  id: string; email: string; phone: string | null; fullName: string;
  role: UserRole; createdAt: string; updatedAt: string;
}
export interface AdminUserListParams { page: number; limit: number; search?: string }
export type AdminUserPage = Page<AdminUser>;
export interface UpdateAccountRolePayload { role: UserRole }
