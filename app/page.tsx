import { Suspense } from "react";
import HomeContent from "./components/HomeContent";
import {
  CardGridSkeleton,
  PageHeaderSkeleton,
  Skeleton,
  SkeletonRegion,
} from "./components/skeletons/Skeleton";

export default function HomePage() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeContent />
    </Suspense>
  );
}

function HomeSkeleton() {
  return (
    <SkeletonRegion label="Loading..." className="min-h-screen bg-cream">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6">
        <Skeleton className="h-7 w-36" />
        <Skeleton className="h-10 w-28 rounded-full" />
      </div>
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        <Skeleton className="h-80 w-full rounded-[2rem]" />
      </div>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <PageHeaderSkeleton />
        <CardGridSkeleton />
      </div>
    </SkeletonRegion>
  );
}
