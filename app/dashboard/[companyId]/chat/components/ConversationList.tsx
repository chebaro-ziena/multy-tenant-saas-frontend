import { useState } from 'react';

import ConversationItem from './ConversationItem';

import type { Conversation } from '../types/chat.types';

interface Props {
  conversations: Conversation[];
  selectedId: string | null;
  loading: boolean;
  unreadCounts: Record<string, number>;
  onSelect: (conversation: Conversation) => void;
}

export default function ConversationList({
  conversations,
  selectedId,
  loading,
  unreadCounts,
  onSelect,
}: Props) {
  const [search, setSearch] = useState('');

  const filteredConversations = conversations.filter(
    (conversation) => {
      const name = conversation.customer?.name || 'Customer';
      const email = conversation.customer?.email || '';

      const query = search.toLowerCase();

      return (
        name.toLowerCase().includes(query) ||
        email.toLowerCase().includes(query)
      );
    },
  );

  return (
    <aside className="border-b border-forest-100 md:border-b-0 md:border-r">
      <div className="border-b border-forest-100 p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Conversations</h2>

          <span className="rounded-full bg-forest-50 px-2.5 py-1 text-xs text-forest-700">
            {conversations.length}
          </span>
        </div>

        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search customers..."
          className="mt-4 w-full rounded-xl border border-forest-100 bg-forest-50 px-4 py-3 text-sm outline-none focus:border-forest-200"
        />
      </div>

      <div className="max-h-[520px] overflow-y-auto">
        {loading ? (
          <p className="p-5 text-sm text-gray-500">
            Loading conversations...
          </p>
        ) : filteredConversations.length === 0 ? (
          <div className="p-6 text-center">
            <p className="font-medium">No conversations found</p>

            <p className="mt-2 text-xs text-gray-500">
              Customer messages will appear here.
            </p>
          </div>
        ) : (
          filteredConversations.map((conversation) => (
            <ConversationItem
              key={conversation.id}
              conversation={conversation}
              active={selectedId === conversation.id}
              unreadCount={unreadCounts[conversation.id] ?? 0}
              onClick={() => onSelect(conversation)}
            />
          ))
        )}
      </div>
    </aside>
  );
}
