import { Suspense } from "react";
import ProductsContent from "./components/ProductsContent";
import {
  CardGridSkeleton,
  PageHeaderSkeleton,
  SkeletonRegion,
} from "../components/skeletons/Skeleton";

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <SkeletonRegion
          label="Loading products..."
          className="mx-auto min-h-screen max-w-7xl px-4 py-10 sm:px-6"
        >
          <PageHeaderSkeleton />
          <CardGridSkeleton />
        </SkeletonRegion>
      }
    >
      <ProductsContent />
    </Suspense>
  );
}
