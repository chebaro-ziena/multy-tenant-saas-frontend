import type { CompanyRole } from '../types/team.types';

export function formatRole(role: CompanyRole): string {
  return role === 'ADMIN' ? 'Admin' : 'Team member';
}
