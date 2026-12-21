import { Suspense } from 'react';
import SubscriptionContent from './components/SubscriptionContent';
import {
  PageHeaderSkeleton,
  PlansSkeleton,
  SkeletonRegion,
} from '../../../components/skeletons/Skeleton';

export default function SubscriptionPage() {
  return (
    <Suspense
      fallback={
        <SkeletonRegion label="Loading subscription..." className="mx-auto max-w-6xl">
          <PageHeaderSkeleton />
          <PlansSkeleton />
        </SkeletonRegion>
      }
    >
      <SubscriptionContent />
    </Suspense>
  );
}
