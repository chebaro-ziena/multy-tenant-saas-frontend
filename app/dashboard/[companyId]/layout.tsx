import { Suspense, type ReactNode } from 'react';
import Link from 'next/link';
import DashboardNavigation, {
  NavigationFallback,
} from './components/DashboardNavigation';
import DashboardAccessGate, {
  FullScreenMessage,
} from './components/DashboardAccess';
import LogoutButton from './components/LogoutButton';

export default function CompanyDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    // The gate resolves the user's role in this company before rendering
    // anything, so TEAM_MEMBERs never see admin pages flash.
    <Suspense fallback={<FullScreenMessage title="Loading your workspace..." />}>
      <DashboardAccessGate>
        <div className="min-h-screen bg-cream text-gray-900 md:flex">
          {/* Deep-forest sidebar, matching the storefront hero */}
          <aside className="flex w-full flex-col bg-gradient-to-b from-forest-800 to-forest-900 p-5 text-white md:sticky md:top-0 md:h-screen md:w-64 md:shrink-0 md:rounded-r-[2rem]">
            <Link href="/" className="text-xl font-semibold">
              Company
              <span className="font-serif text-2xl font-normal italic text-forest-200">
                Hub
              </span>
            </Link>

            <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-forest-200/70">
              Workspace
            </p>

            <Suspense fallback={<NavigationFallback />}>
              <DashboardNavigation />
            </Suspense>

            <LogoutButton />
          </aside>

          <main className="min-w-0 flex-1 p-5 sm:p-8 lg:p-10">
            {children}
          </main>
        </div>
      </DashboardAccessGate>
    </Suspense>
  );
}
