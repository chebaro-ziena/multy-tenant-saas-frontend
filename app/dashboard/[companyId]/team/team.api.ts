import { isRateLimited, rateLimitMessage } from '../../../lib/rateLimit';
import type {
  AddTeamMemberInput,
  CompanyRole,
  RemoveMemberResponse,
  TeamMember,
  UpdateRoleResponse,
} from './types/team.types';

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

/** Error carrying the HTTP status and the backend's readable message. */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === 'AbortError';
}

// NestJS errors: { statusCode, message: string | string[] }
function extractMessage(data: unknown, status: number): string {
  if (typeof data === 'object' && data !== null && 'message' in data) {
    const { message } = data as { message: unknown };

    if (typeof message === 'string' && message) return message;

    if (Array.isArray(message)) {
      const parts = message.filter(
        (item): item is string => typeof item === 'string',
      );
      if (parts.length > 0) return parts.join('. ');
    }
  }

  return `Request failed (${status}).`;
}

async function request<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    credentials: 'include',
    headers: {
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...init.headers,
    },
  });

  const data: unknown = await response.json().catch(() => null);

  if (isRateLimited(response)) {
    throw new ApiError(response.status, rateLimitMessage());
  }

  if (!response.ok) {
    throw new ApiError(response.status, extractMessage(data, response.status));
  }

  return data as T;
}

const teamPath = (companyId: string) =>
  `/companies/${encodeURIComponent(companyId)}/team`;

export function getTeamMembers(
  companyId: string,
  signal?: AbortSignal,
): Promise<TeamMember[]> {
  return request<TeamMember[]>(teamPath(companyId), { signal });
}

export function addTeamMember(
  companyId: string,
  input: AddTeamMemberInput,
  signal?: AbortSignal,
): Promise<TeamMember> {
  return request<TeamMember>(teamPath(companyId), {
    method: 'POST',
    body: JSON.stringify(input),
    signal,
  });
}

export function updateTeamMemberRole(
  companyId: string,
  membershipId: string,
  role: CompanyRole,
  signal?: AbortSignal,
): Promise<UpdateRoleResponse> {
  return request<UpdateRoleResponse>(
    `${teamPath(companyId)}/${encodeURIComponent(membershipId)}`,
    {
      method: 'PATCH',
      body: JSON.stringify({ role }),
      signal,
    },
  );
}

export function removeTeamMember(
  companyId: string,
  membershipId: string,
  signal?: AbortSignal,
): Promise<RemoveMemberResponse> {
  return request<RemoveMemberResponse>(
    `${teamPath(companyId)}/${encodeURIComponent(membershipId)}`,
    { method: 'DELETE', signal },
  );
}

/** Current user id from /auth/me ({ user: { userId } }). UI-only; backend enforces rules. */
export async function getCurrentUserId(
  signal?: AbortSignal,
): Promise<string | null> {
  const data = await request<{ user?: { userId?: string; id?: string } }>(
    '/auth/me',
    { signal },
  );

  return data.user?.userId ?? data.user?.id ?? null;
}
