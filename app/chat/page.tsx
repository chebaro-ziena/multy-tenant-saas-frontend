import { Suspense } from "react";
import CustomerChatContent from "./components/CustomerChatContent";
import { ChatWindowSkeleton } from "../components/skeletons/Skeleton";

export default function CustomerChatPage() {
  return (
    <Suspense fallback={<ChatWindowSkeleton />}>
      <CustomerChatContent />
    </Suspense>
  );
}
