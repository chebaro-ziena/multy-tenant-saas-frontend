import type { ReactNode } from "react";

type SkeletonProps = {
  className?: string;
};

/** Base pulsing block. Size and shape come from `className`. */
export function Skeleton({ className = "" }: SkeletonProps) {
  return (
    <div
      aria-hidden
      className={`animate-pulse rounded-lg bg-forest-100/70 ${className}`}
    />
  );
}

/** Wraps skeleton content so screen readers announce a single loading state. */
export function SkeletonRegion({
  label,
  className = "",
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div role="status" aria-busy="true" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

export function PageHeaderSkeleton() {
  return (
    <div>
      <Skeleton className="h-3 w-32" />
      <Skeleton className="mt-4 h-9 w-72 max-w-full" />
      <Skeleton className="mt-3 h-4 w-96 max-w-full" />
    </div>
  );
}

export function CardGridSkeleton({
  count = 6,
  className = "sm:grid-cols-2 lg:grid-cols-3",
}: {
  count?: number;
  className?: string;
}) {
  return (
    <div className={`mt-8 grid gap-5 ${className}`}>
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          className="rounded-3xl border border-forest-100 bg-white p-5 shadow-sm"
        >
          <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
          <Skeleton className="mt-4 h-5 w-2/3" />
          <Skeleton className="mt-2 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-1/2" />
        </div>
      ))}
    </div>
  );
}

export function ListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="mt-8 divide-y divide-forest-100 rounded-2xl border border-forest-100 bg-white">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-4 p-4">
          <Skeleton className="size-10 shrink-0 rounded-full" />
          <div className="flex-1">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="mt-2 h-3 w-56 max-w-full" />
          </div>
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
      ))}
    </div>
  );
}

function MessageBubblesSkeleton() {
  return (
    <div className="flex-1 space-y-4 p-5">
      {[
        "w-2/3",
        "ml-auto w-1/2",
        "w-3/5",
        "ml-auto w-2/5",
        "w-1/2",
      ].map((width, i) => (
        <Skeleton key={i} className={`h-12 rounded-2xl ${width}`} />
      ))}
    </div>
  );
}

function ChatInputSkeleton() {
  return (
    <div className="flex gap-3 border-t border-forest-100 p-4">
      <Skeleton className="h-11 flex-1 rounded-full" />
      <Skeleton className="h-11 w-20 rounded-full" />
    </div>
  );
}

/** Single conversation (customer side). */
export function ChatWindowSkeleton() {
  return (
    <SkeletonRegion
      label="Loading chat..."
      className="mx-auto flex min-h-screen w-full max-w-3xl flex-col p-4 sm:p-6"
    >
      <div className="flex items-center gap-3 pb-4">
        <Skeleton className="size-10 rounded-full" />
        <Skeleton className="h-5 w-40" />
      </div>
      <div className="flex flex-1 flex-col rounded-3xl border border-forest-100 bg-white">
        <MessageBubblesSkeleton />
        <ChatInputSkeleton />
      </div>
    </SkeletonRegion>
  );
}

/** Conversation list + window (dashboard side). */
export function DashboardChatSkeleton() {
  return (
    <SkeletonRegion
      label="Loading chat..."
      className="mx-auto grid h-[calc(100vh-5rem)] max-w-7xl gap-5 md:grid-cols-[18rem_1fr]"
    >
      <div className="space-y-3 rounded-3xl border border-forest-100 bg-white p-4">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="flex items-center gap-3">
            <Skeleton className="size-9 shrink-0 rounded-full" />
            <div className="flex-1">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="mt-2 h-3 w-1/2" />
            </div>
          </div>
        ))}
      </div>
      <div className="hidden flex-col rounded-3xl border border-forest-100 bg-white md:flex">
        <MessageBubblesSkeleton />
        <ChatInputSkeleton />
      </div>
    </SkeletonRegion>
  );
}

export function PlansSkeleton() {
  return (
    <div className="mt-8 grid gap-5 md:grid-cols-2">
      {[0, 1].map((i) => (
        <div
          key={i}
          className="rounded-3xl border border-forest-100 bg-white p-6 shadow-sm"
        >
          <Skeleton className="h-5 w-24" />
          <Skeleton className="mt-4 h-10 w-32" />
          <div className="mt-6 space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-2/3" />
          </div>
          <Skeleton className="mt-6 h-11 w-full rounded-full" />
        </div>
      ))}
    </div>
  );
}

/** Generic content skeleton used by the route-level loading.tsx files. */
export function PageSkeleton() {
  return (
    <SkeletonRegion label="Loading page..." className="mx-auto w-full max-w-6xl">
      <PageHeaderSkeleton />
      <CardGridSkeleton count={4} className="sm:grid-cols-2" />
    </SkeletonRegion>
  );
}
