import { Suspense } from "react";
import SubscriptionSuccessContent from "./components/SubscriptionSuccessContent";
import { Skeleton, SkeletonRegion } from "../../components/skeletons/Skeleton";

export default function SubscriptionSuccessPage() {
  return (
    <Suspense
      fallback={
        <SkeletonRegion
          label="Checking your subscription..."
          className="flex min-h-screen items-center justify-center bg-cream px-4"
        >
          <div className="w-full max-w-md rounded-3xl border border-forest-100 bg-white p-8 text-center shadow-sm">
            <Skeleton className="mx-auto size-14 rounded-full" />
            <Skeleton className="mx-auto mt-5 h-7 w-48" />
            <Skeleton className="mx-auto mt-3 h-4 w-64 max-w-full" />
            <Skeleton className="mx-auto mt-6 h-11 w-40 rounded-full" />
          </div>
        </SkeletonRegion>
      }
    >
      <SubscriptionSuccessContent />
    </Suspense>
  );
}
