'use client';

import {
  COMPANY_ROLES,
  type CompanyRole,
  type TeamMember,
} from '../types/team.types';
import type { RowAction } from '../hooks/useTeamMembers';
import { formatRole } from './formatRole';

type Props = {
  member: TeamMember;
  isCurrentUser: boolean;
  pending?: RowAction;
  error?: string;
  onChangeRole: (membershipId: string, role: CompanyRole) => void;
  onRemove: (membershipId: string) => void;
};

export default function TeamMemberRow({
  member,
  isCurrentUser,
  pending,
  error,
  onChangeRole,
  onRemove,
}: Props) {
  const busy = Boolean(pending);
  const locked = isCurrentUser || busy;

  const handleRemove = () => {
    if (window.confirm(`Remove ${member.name || member.email} from the team?`)) {
      onRemove(member.membershipId);
    }
  };

  return (
    <tr className="border-b border-forest-50 align-top last:border-0">
      <td className="px-5 py-4">
        <p className="font-medium">
          {member.name}
          {isCurrentUser && (
            <span className="ml-2 rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs text-emerald-700">
              You
            </span>
          )}
        </p>
        <p className="mt-1 text-gray-500">{member.email}</p>
        {error && (
          <p role="alert" className="mt-2 text-xs text-red-600">
            {error}
          </p>
        )}
      </td>

      <td className="px-5 py-4">
        <select
          aria-label={`Role for ${member.email}`}
          value={member.role}
          disabled={locked}
          onChange={(event) =>
            onChangeRole(member.membershipId, event.target.value as CompanyRole)
          }
          className="rounded-lg border border-forest-100 bg-cream px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
        >
          {COMPANY_ROLES.map((option) => (
            <option key={option} value={option}>
              {formatRole(option)}
            </option>
          ))}
        </select>
        {pending === 'role' && (
          <p className="mt-1 text-xs text-gray-500">Saving...</p>
        )}
      </td>

      <td className="whitespace-nowrap px-5 py-4 text-gray-500">
        {member.joinedAt
          ? new Date(member.joinedAt).toLocaleDateString()
          : '—'}
      </td>

      <td className="px-5 py-4 text-right">
        <button
          type="button"
          onClick={handleRemove}
          disabled={locked}
          className="rounded-lg border border-red-500/30 px-3 py-2 text-xs text-red-600 hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {pending === 'remove' ? 'Removing...' : 'Remove'}
        </button>
      </td>
    </tr>
  );
}
