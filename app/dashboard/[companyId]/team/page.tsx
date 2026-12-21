import { Suspense } from 'react';
import {
  ListSkeleton,
  PageHeaderSkeleton,
  SkeletonRegion,
} from '../../../components/skeletons/Skeleton';
import TeamContent from './TeamContent';

type TeamPageProps = {
  params: Promise<{
    companyId: string;
  }>;
};

export default function TeamPage({ params }: TeamPageProps) {
  return (
    <Suspense fallback={<TeamLoading />}>
      <TeamPageContent params={params} />
    </Suspense>
  );
}

async function TeamPageContent({ params }: TeamPageProps) {
  const { companyId } = await params;

  return <TeamContent companyId={companyId} />;
}

function TeamLoading() {
  return (
    <SkeletonRegion label="Loading team..." className="mx-auto max-w-6xl">
      <PageHeaderSkeleton />
      <ListSkeleton />
    </SkeletonRegion>
  );
}
