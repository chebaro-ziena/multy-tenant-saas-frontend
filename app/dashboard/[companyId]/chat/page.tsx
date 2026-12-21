import { Suspense } from 'react';
import ChatContent from './components/ChatContent';
import { DashboardChatSkeleton } from '../../../components/skeletons/Skeleton';

export default function ChatPage() {
  return (
    <Suspense fallback={<DashboardChatSkeleton />}>
      <ChatContent />
    </Suspense>
  );
}
