import { Suspense } from 'react';
import ProductsClient from './components/ProductsClient';
import {
  CardGridSkeleton,
  PageHeaderSkeleton,
  SkeletonRegion,
} from '../../../components/skeletons/Skeleton';

export const instant = false;

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <SkeletonRegion label="Loading products..." className="mx-auto max-w-6xl">
          <PageHeaderSkeleton />
          <CardGridSkeleton />
        </SkeletonRegion>
      }
    >
      <ProductsClient />
    </Suspense>
  );
}
