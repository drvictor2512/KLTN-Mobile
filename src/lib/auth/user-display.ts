import type { CurrentUser } from './types';

/** Mirrors `KLTN_Web`'s `src/components/layout/user-menu.tsx#getInitials`. */
export function getInitials(fullName: string): string {
  const names = fullName.trim().split(/\s+/).filter(Boolean);

  if (names.length === 0) return 'U';

  const firstName = names.at(0) ?? 'U';
  const lastName = names.at(-1) ?? firstName;

  if (names.length === 1) return firstName.charAt(0).toUpperCase();

  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

export function getRoleLabel(role: CurrentUser['role']): string {
  return role === 'ADMIN' ? 'Quản trị viên' : 'Người dùng';
}
