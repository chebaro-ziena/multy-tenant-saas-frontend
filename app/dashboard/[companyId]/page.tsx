import Link from 'next/link';
import { Suspense } from 'react';

async function CompanyId({ params }: PageProps<'/dashboard/[companyId]'>) {
  const { companyId } = await params;

  return <>{companyId}</>;
}

export default function CompanyOverviewPage(
  props: PageProps<'/dashboard/[companyId]'>,
) {
  const cards = [
    {
      title: 'Products',
      description: 'Manage your catalog and publish products for customers.',
      href: './products',
      action: 'Manage products',
    },
    {
      title: 'Team members',
      description: 'View the people who belong to your company.',
      href: './team',
      action: 'View team',
    },
    {
      title: 'Customer chat',
      description: 'Create a place for customers to contact your team.',
      href: './chat',
      action: 'Open chat',
    },
    {
      title: 'Subscription',
      description: 'Review your current plan and available plans.',
      href: './subscription',
      action: 'View plans',
    },
  ];

  return (
    <div className="mx-auto max-w-6xl">
      <p className="text-sm font-semibold uppercase tracking-widest text-forest-700">
        Company workspace
      </p>

      <div className="mt-3 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-semibold sm:text-4xl">
            Dashboard{" "}
            <span className="font-serif text-4xl font-normal italic text-forest-700 sm:text-5xl">
              overview
            </span>
          </h1>
          <p className="mt-2 text-gray-500">
            Manage your business from one workspace.
          </p>
        </div>

        <span className="w-fit rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-700">
          Workspace selected
        </span>
      </div>

      <div className="mt-8 rounded-2xl border border-forest-100 bg-gradient-to-r from-forest-100 to-white p-6 sm:p-8">
        <p className="text-sm text-gray-500">Company ID</p>
        <p className="mt-2 break-all font-mono text-sm text-gray-700">
          <Suspense
            fallback={
              <span aria-hidden className="inline-block h-4 w-64 max-w-full animate-pulse rounded-lg bg-forest-100/70 align-middle" />
            }
          >
            <CompanyId {...props} />
          </Suspense>
        </p>
        <p className="mt-4 text-sm text-gray-500">
          This workspace is identified by its company ID. Company details
          can be loaded here once the backend exposes a company details endpoint.
        </p>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {cards.map((card) => (
          <article
            key={card.title}
            className="rounded-3xl border border-forest-100 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <h2 className="text-xl font-semibold">{card.title}</h2>
            <p className="mt-3 min-h-12 text-sm leading-6 text-gray-500">
              {card.description}
            </p>
            <Link
              href={card.href}
              className="mt-5 inline-flex rounded-lg bg-forest-50/60 px-4 py-2.5 text-sm font-semibold text-forest-700 hover:bg-forest-100"
            >
              {card.action} →
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}


