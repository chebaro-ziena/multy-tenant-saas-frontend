'use client';

import Link from 'next/link';
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { useParams, usePathname, useRouter } from 'next/navigation';

import {
  AuthError,
  canAccessDashboardPath,
  chatPath,
  fetchMe,
  findMembership,
  type AuthMe,
  type CompanyMembership,
} from '../../../lib/auth';

type DashboardAccess = {
  me: AuthMe;
  membership: CompanyMembership;
};

const DashboardAccessContext = createContext<DashboardAccess | null>(null);

/** Current user + their membership in this company. Only inside DashboardAccessGate. */
export function useDashboardAccess(): DashboardAccess {
  const value = useContext(DashboardAccessContext);
  if (!value) {
    throw new Error('useDashboardAccess must be used inside DashboardAccessGate');
  }
  return value;
}

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; me: AuthMe };

/**
 * Loads /auth/me, checks the user's real membership in this company and
 * redirects TEAM_MEMBERs away from admin-only pages. UX only — the backend
 * authorizes every request.
 */
export default function DashboardAccessGate({
  children,
}: {
  children: ReactNode;
}) {
  const { companyId } = useParams<{ companyId: string }>();
  const pathname = usePathname();
  const router = useRouter();
  const [state, setState] = useState<LoadState>({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();

    fetchMe(controller.signal)
      .then((me) => setState({ status: 'ready', me }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;

        if (err instanceof AuthError && err.status === 401) {
          router.replace('/');
          return;
        }

        setState({
          status: 'error',
          message:
            err instanceof Error ? err.message : 'Could not load your account.',
        });
      });

    return () => controller.abort();
  }, [router]);

  const membership =
    state.status === 'ready' ? findMembership(state.me, companyId) : null;

  const allowed =
    membership !== null &&
    canAccessDashboardPath(membership.role, companyId, pathname);

  // TEAM_MEMBER on an admin-only page → their company's chat.
  useEffect(() => {
    if (membership && !allowed) {
      router.replace(chatPath(companyId));
    }
  }, [membership, allowed, companyId, router]);

  if (state.status === 'loading') {
    return <FullScreenMessage title="Loading your workspace..." />;
  }

  if (state.status === 'error') {
    return (
      <FullScreenMessage title="Something went wrong" body={state.message} />
    );
  }

  if (!membership) {
    return (
      <FullScreenMessage
        title="No access to this company"
        body="Your account is not a member of this company workspace. Ask a company admin to add you."
      />
    );
  }

  if (!allowed) {
    return <FullScreenMessage title="Redirecting to chat..." />;
  }

  return (
    <DashboardAccessContext.Provider value={{ me: state.me, membership }}>
      {children}
    </DashboardAccessContext.Provider>
  );
}

export function FullScreenMessage({
  title,
  body,
}: {
  title: string;
  body?: string;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-cream p-6 text-center text-gray-900">
      <div className="max-w-md" role={body ? 'alert' : 'status'}>
        <h1 className="text-xl font-semibold">{title}</h1>
        {body && (
          <>
            <p className="mt-3 text-sm text-gray-500">{body}</p>
            <Link
              href="/"
              className="mt-6 inline-block rounded-full bg-forest-700 text-white px-5 py-3 text-sm font-semibold hover:bg-forest-800"
            >
              Back to home
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
