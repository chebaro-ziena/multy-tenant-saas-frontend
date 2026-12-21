import { PageSkeleton } from "./components/skeletons/Skeleton";

// Shared fallback shown while any route segment is loading during navigation.
export default function Loading() {
  return (
    <main className="min-h-screen bg-cream px-4 py-10 sm:px-6">
      <PageSkeleton />
    </main>
  );
}
