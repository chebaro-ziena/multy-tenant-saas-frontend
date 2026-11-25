// Keep in sync with the backend team module.
export type CompanyRole = 'ADMIN' | 'TEAM_MEMBER';

export const COMPANY_ROLES: readonly CompanyRole[] = ['ADMIN', 'TEAM_MEMBER'];

export type TeamMember = {
  membershipId: string;
  userId: string;
  name: string;
  email: string;
  role: CompanyRole;
  joinedAt: string; // ISO date
};

export type AddTeamMemberInput = {
  email: string;
  role: CompanyRole;
};

export type UpdateRoleResponse = {
  membershipId: string;
  userId: string;
  role: CompanyRole;
};

export type RemoveMemberResponse = {
  message: string;
};
