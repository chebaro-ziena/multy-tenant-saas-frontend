import { PageSkeleton } from "../../components/skeletons/Skeleton";

// Renders inside the dashboard layout, so the sidebar stays visible while
// switching between dashboard pages.
export default function DashboardLoading() {
  return <PageSkeleton />;
}
