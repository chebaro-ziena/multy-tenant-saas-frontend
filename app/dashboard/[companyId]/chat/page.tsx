'use client';

import { Suspense } from 'react';
import { useParams } from 'next/navigation';

import { useChat } from './hooks/useChat';
import { useDashboardAccess } from '../components/DashboardAccess';

import ConversationList from './components/ConversationList';
import ChatWindow from './components/ChatWindow';

function ChatContent() {
  const { companyId } = useParams<{ companyId: string }>();

  const {
    conversations,
    selectedConversation,
    messages,
    loading,
    messagesLoading,
    sending,
    connected,
    typing,
    error,
    selectConversation,
    sendMessage,
    emitTyping,
    deleteConversation,
    deletingId,
  } = useChat(companyId);

  const isAdmin = useDashboardAccess().membership.role === 'ADMIN';

  return (
    <div className="mx-auto max-w-7xl text-gray-900">
      {/* Page header */}
      <div className="mb-8">
        <p className="text-sm text-gray-500">Customer support</p>

        <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-semibold">
              Live{" "}
              <span className="font-serif text-4xl font-normal italic text-forest-700">
                chat
              </span>
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Manage customer conversations in your workspace.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-forest-100 bg-white px-4 py-2 text-sm">
            <span
              className={`size-2 rounded-full ${
                connected ? 'bg-emerald-400' : 'bg-red-400'
              }`}
            />

            {connected ? 'Connected' : 'Disconnected'}
          </div>
        </div>
      </div>

      {/* Chat layout */}
      <section className="grid min-h-[650px] overflow-hidden rounded-[2rem] bg-white shadow-sm ring-1 ring-forest-100 md:grid-cols-[300px_1fr]">
        <ConversationList
          conversations={conversations}
          selectedId={selectedConversation?.id || null}
          loading={loading}
          onSelect={selectConversation}
        />

        <ChatWindow
          conversation={selectedConversation}
          messages={messages}
          loading={messagesLoading}
          sending={sending}
          typing={typing}
          connected={connected}
          error={error}
          onSend={sendMessage}
          onTyping={emitTyping}
          canDelete={isAdmin}
          deleting={deletingId === selectedConversation?.id}
          onDelete={(id) => void deleteConversation(id)}
        />
      </section>
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl p-6 text-gray-500">
          Loading chat...
        </div>
      }
    >
      <ChatContent />
    </Suspense>
  );
}


