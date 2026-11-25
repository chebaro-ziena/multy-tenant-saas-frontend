'use client';

import Link from 'next/link';
import { useParams, usePathname } from 'next/navigation';

import type { CompanyRole } from '../../../lib/auth';
import { formatCompanyRole } from '../../../lib/auth';
import { useDashboardAccess } from './DashboardAccess';

type NavItem = {
  label: string;
  path: string;
  icon: string;
  roles: readonly CompanyRole[];
};

const ADMIN_ONLY: readonly CompanyRole[] = ['ADMIN'];
const STAFF: readonly CompanyRole[] = ['ADMIN', 'TEAM_MEMBER'];

const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Overview', path: '', icon: '▦', roles: ADMIN_ONLY },
  { label: 'Products', path: '/products', icon: '□', roles: ADMIN_ONLY },
  { label: 'Team', path: '/team', icon: '♧', roles: ADMIN_ONLY },
  { label: 'Chat', path: '/chat', icon: '☏', roles: STAFF },
  { label: 'Subscription', path: '/subscription', icon: '◇', roles: ADMIN_ONLY },
];

export function NavigationFallback() {
  return (
    <nav className="mt-6 flex gap-2 overflow-x-auto md:flex-col">
      {['Overview', 'Products', 'Team', 'Chat', 'Subscription'].map(
        (label) => (
          <span
            key={label}
            className="rounded-full px-4 py-2.5 text-sm text-forest-200/60"
          >
            {label}
          </span>
        ),
      )}
    </nav>
  );
}

export default function DashboardNavigation() {
  const { companyId } = useParams<{ companyId: string }>();
  const pathname = usePathname();
  const { me, membership } = useDashboardAccess();

  const navigation = NAV_ITEMS.filter((item) =>
    item.roles.includes(membership.role),
  );

  return (
    <>
      <div className="mt-6 rounded-2xl border border-white/10 bg-white/10 p-3 backdrop-blur">
        <p className="truncate text-sm font-medium">
          {me.user.name || me.user.email}
        </p>
        <p className="mt-0.5 truncate text-xs text-forest-200">
          {membership.companyName}
        </p>
        <span
          className={`mt-2 inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
            membership.role === 'ADMIN'
              ? 'bg-white/15 text-white'
              : 'bg-amber-200/20 text-amber-100'
          }`}
        >
          {formatCompanyRole(membership.role)}
        </span>
      </div>

      <nav className="mt-6 flex gap-2 overflow-x-auto md:flex-col">
        {navigation.map((item) => {
          const href = `/dashboard/${companyId}${item.path}`;
          const active = pathname === href;

          return (
            <Link
              key={href}
              href={href}
              className={`flex shrink-0 items-center gap-3 rounded-full px-4 py-2.5 text-sm transition ${
                active
                  ? 'bg-white font-medium text-forest-800'
                  : 'text-forest-100 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span aria-hidden="true">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
