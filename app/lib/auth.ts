// Shape of GET /auth/me. Roles and memberships come from the backend DB;
// the frontend only uses them for UX (routing, hiding nav). The backend
// still authorizes every request.

export type CompanyRole = 'ADMIN' | 'TEAM_MEMBER';

export type CompanyMembership = {
  membershipId: string;
  companyId: string;
  companyName: string;
  companySlug: string;
  role: CompanyRole;
};

export type AuthUser = {
  userId: string;
  email: string;
  name?: string | null;
};

export type AuthMe = {
  user: AuthUser;
  memberships: CompanyMembership[];
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

export class AuthError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'AuthError';
  }
}

/** Fetches the authenticated user. Throws AuthError(401) when logged out. */
export async function fetchMe(signal?: AbortSignal): Promise<AuthMe> {
  const response = await fetch(`${API_URL}/auth/me`, {
    credentials: 'include',
    cache: 'no-store',
    signal,
  });

  if (!response.ok) {
    throw new AuthError(
      response.status,
      response.status === 401
        ? 'Please sign in to continue.'
        : `Could not load your account (${response.status}).`,
    );
  }

  const data = (await response.json()) as Partial<AuthMe>;

  if (!data.user?.userId) {
    throw new AuthError(500, 'The server returned an invalid user.');
  }

  return {
    user: data.user,
    memberships: Array.isArray(data.memberships) ? data.memberships : [],
  };
}

export function findMembership(
  me: AuthMe,
  companyId: string,
): CompanyMembership | null {
  return me.memberships.find((m) => m.companyId === companyId) ?? null;
}

export const chatPath = (companyId: string) =>
  `/dashboard/${companyId}/chat`;

/**
 * Where to send a user after login, based on their real memberships.
 * ADMIN wins over TEAM_MEMBER if the user has both. null = customer
 * (keep the existing customer experience).
 */
export function getPostLoginPath(me: AuthMe): string | null {
  const admin = me.memberships.find((m) => m.role === 'ADMIN');
  if (admin) return `/dashboard/${admin.companyId}`;

  const teamMember = me.memberships.find((m) => m.role === 'TEAM_MEMBER');
  if (teamMember) return chatPath(teamMember.companyId);

  return null;
}

/** Dashboard sub-routes a TEAM_MEMBER may open. Everything else redirects to chat. */
export function canAccessDashboardPath(
  role: CompanyRole,
  companyId: string,
  pathname: string,
): boolean {
  if (role === 'ADMIN') return true;

  const chat = chatPath(companyId);
  return pathname === chat || pathname.startsWith(`${chat}/`);
}

/**
 * Mirrors the backend rule: a user who is TEAM_MEMBER in any company can't
 * subscribe or upgrade. UX only — the backend rejects it regardless.
 */
export function isTeamMemberAnywhere(
  memberships: readonly CompanyMembership[],
): boolean {
  return memberships.some((m) => m.role === 'TEAM_MEMBER');
}

export function formatCompanyRole(role: CompanyRole): string {
  return role === 'ADMIN' ? 'Admin' : 'Team member';
}
