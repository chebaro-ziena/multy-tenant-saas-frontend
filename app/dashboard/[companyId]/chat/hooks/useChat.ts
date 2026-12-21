
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import { emitWithAck, getChatSocket } from '../../../../lib/socket';
import { useMessageSound } from '../../../../lib/useMessageSound';

import type {
  Conversation,
  Message,
  SocketAck,
  TypingEvent,
} from '../types/chat.types';

// Return a copy of the record without `key` (same reference if absent).
function withoutKey(record: Record<string, number>, key: string) {
  if (!(key in record)) return record;
  const next = { ...record };
  delete next[key];
  return next;
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export function useChat(companyId: string) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] =
    useState<Conversation | null>(null);

  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [sending, setSending] = useState(false);

  const [connected, setConnected] = useState(false);
  const [typing, setTyping] = useState(false);
  const [error, setError] = useState('');

  const selectedConversationRef = useRef<string | null>(null);
  // Ref (not state) so socket listeners always see the latest value
  // without re-subscribing / reconnecting the socket.
  const currentUserIdRef = useRef<string | null>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  const playMessageSound = useMessageSound();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  // Unread incoming messages per conversation id (only for conversations
  // that are not currently open).
  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({});

  // Drop a conversation from the list; clear the panel if it was open.
  const removeConversationFromState = useCallback((conversationId: string) => {
    setConversations((previous) =>
      previous.filter((conversation) => conversation.id !== conversationId),
    );

    setUnreadCounts((previous) => withoutKey(previous, conversationId));

    if (selectedConversationRef.current === conversationId) {
      selectedConversationRef.current = null;
      setSelectedConversation(null);
      setMessages([]);
      setTyping(false);
    }
  }, []);

  // Load current user
  useEffect(() => {
    const controller = new AbortController();

    const loadCurrentUser = async () => {
      try {
        const response = await fetch(`${API_URL}/auth/me`, {
          credentials: 'include',
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error('Failed to load current user');
        }

        const data = await response.json();
        const userId: string | undefined =
          data.user?.userId ?? data.user?.id;

        if (userId && !controller.signal.aborted) {
          currentUserIdRef.current = userId;
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error('Failed to load current user:', err);
      }
    };

    loadCurrentUser();

    return () => {
      controller.abort();
    };
  }, []);

  // Load company conversations
  const fetchConversations = useCallback(
    async (signal?: AbortSignal) => {
      try {
        const response = await fetch(
          `${API_URL}/chat/company/${companyId}`,
          {
            credentials: 'include',
            signal,
          },
        );

        if (!response.ok) {
          throw new Error('Failed to load conversations');
        }

        const data: Conversation[] = await response.json();

        if (!signal?.aborted) {
          setConversations(data);
          setError('');
        }
      } catch (err) {
        if (signal?.aborted) return;

        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load conversations',
        );
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [companyId],
  );

  // Load messages
  const fetchMessages = useCallback(
    async (conversationId: string, signal?: AbortSignal) => {
      try {
        const response = await fetch(
          `${API_URL}/chat/conversations/${conversationId}/messages`,
          {
            credentials: 'include',
            signal,
          },
        );

        if (!response.ok) {
          throw new Error('Failed to load messages');
        }

        const data: Message[] = await response.json();

        if (
          !signal?.aborted &&
          selectedConversationRef.current === conversationId
        ) {
          setMessages(data);
          setError('');
        }
      } catch (err) {
        if (signal?.aborted) return;

        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load messages',
        );
      } finally {
        if (!signal?.aborted) {
          setMessagesLoading(false);
        }
      }
    },
    [],
  );

  // Initial conversations request
  useEffect(() => {
    const controller = new AbortController();

    const loadConversations = async () => {
      await fetchConversations(controller.signal);
    };

    loadConversations();

    return () => {
      controller.abort();
    };
  }, [fetchConversations]);

  // Socket connection and listeners
  useEffect(() => {
    const socket = getChatSocket();

    // Company room delivers new_message for every conversation of the company.
    const joinCompany = () => {
      socket.emit('join_company', { companyId });
    };

    const handleConnect = () => {
      setConnected(true);
      joinCompany();

      const conversationId = selectedConversationRef.current;

      if (conversationId) {
        socket.emit('join_conversation', { conversationId });
      }
    };

    const handleDisconnect = () => {
      setConnected(false);
    };

    const handleNewMessage = (newMessage: Message) => {
      // Play sound only for incoming messages (not sent by this admin).
      const userId = currentUserIdRef.current;
      const isIncoming = Boolean(userId) && newMessage.senderId !== userId;
      const isSelected =
        newMessage.conversationId === selectedConversationRef.current;

      if (isIncoming) {
        playMessageSound(newMessage.id);
      }

      if (isIncoming && !isSelected) {
        setUnreadCounts((previous) => ({
          ...previous,
          [newMessage.conversationId]:
            (previous[newMessage.conversationId] ?? 0) + 1,
        }));
      }

      if (isSelected) {
        setMessages((previous) => {
          // Prevent duplicate messages
          if (previous.some((item) => item.id === newMessage.id)) {
            return previous;
          }

          return [...previous, newMessage];
        });
      }

      // Update conversation order and last message time
      setConversations((previous) => {
        // A conversation we don't know yet (newly started): reload the list.
        if (
          !previous.some(
            (conversation) => conversation.id === newMessage.conversationId,
          )
        ) {
          void fetchConversations();
          return previous;
        }

        const updated = previous.map((conversation) =>
          conversation.id === newMessage.conversationId
            ? {
                ...conversation,
                lastMessageAt: newMessage.createdAt,
              }
            : conversation,
        );

        return [...updated].sort(
          (a, b) =>
            new Date(b.lastMessageAt || 0).getTime() -
            new Date(a.lastMessageAt || 0).getTime(),
        );
      });
    };

    const handleTyping = (data: TypingEvent) => {
      if (
        data.conversationId !== selectedConversationRef.current ||
        data.userId === currentUserIdRef.current
      ) {
        return;
      }

      setTyping(true);

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      typingTimeoutRef.current = setTimeout(() => {
        setTyping(false);
        typingTimeoutRef.current = null;
      }, 2000);
    };

    // Another admin (or another tab) deleted a conversation.
    const handleConversationDeleted = (data: { conversationId: string }) => {
      removeConversationFromState(data.conversationId);
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('new_message', handleNewMessage);
    socket.on('typing', handleTyping);
    socket.on('conversation_deleted', handleConversationDeleted);

    if (socket.connected) {
      setConnected(true);
      joinCompany();

      const conversationId = selectedConversationRef.current;

      if (conversationId) {
        socket.emit('join_conversation', { conversationId });
      }
    } else {
      socket.connect();
    }

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('new_message', handleNewMessage);
      socket.off('typing', handleTyping);
      socket.off('conversation_deleted', handleConversationDeleted);

      if (socket.connected) {
        socket.emit('leave_company', { companyId });
      }

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = null;
      }

      socket.disconnect();
    };
  }, [
    companyId,
    fetchConversations,
    playMessageSound,
    removeConversationFromState,
  ]);

  // Select conversation
  const selectConversation = useCallback(
    (conversation: Conversation) => {
      const socket = getChatSocket();
      const previousId = selectedConversationRef.current;

      if (previousId && socket.connected) {
        socket.emit('leave_conversation', {
          conversationId: previousId,
        });
      }

      selectedConversationRef.current = conversation.id;

      setUnreadCounts((previous) => withoutKey(previous, conversation.id));

      setSelectedConversation(conversation);
      setMessages([]);
      setTyping(false);
      setMessagesLoading(true);
      setError('');

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = null;
      }
    },
    [],
  );

  // Load messages and join selected conversation
  useEffect(() => {
    if (!selectedConversation) return;

    const controller = new AbortController();
    const socket = getChatSocket();
    const conversationId = selectedConversation.id;

    const loadMessages = async () => {
      await fetchMessages(conversationId, controller.signal);
    };

    loadMessages();

    if (socket.connected) {
      socket.emit('join_conversation', { conversationId });
    }

    return () => {
      controller.abort();

      if (socket.connected) {
        socket.emit('leave_conversation', { conversationId });
      }
    };
  }, [selectedConversation, fetchMessages]);

  // Send message
  const sendMessage = useCallback(
    (content: string) => {
      return new Promise<boolean>((resolve) => {
        const socket = getChatSocket();

        if (
          !selectedConversation ||
          !socket.connected ||
          !content.trim() ||
          sending
        ) {
          setError('Unable to send message. Check your connection.');
          resolve(false);
          return;
        }

        if (selectedConversation.status === 'CLOSED') {
          setError('This conversation is closed.');
          resolve(false);
          return;
        }

        setSending(true);
        setError('');

        void emitWithAck<SocketAck>(socket, 'send_message', {
          conversationId: selectedConversation.id,
          content: content.trim(),
        }).then((result) => {
          setSending(false);

          if (!result.ok || !result.data?.success) {
            setError(
              result.ok
                ? result.data?.message || 'Failed to send message'
                : result.message,
            );
            resolve(false);
            return;
          }

          resolve(true);
        });
      });
    },
    [selectedConversation, sending],
  );

  // Typing indicator
  const emitTyping = useCallback(() => {
    if (!selectedConversation) return;

    const socket = getChatSocket();

    if (socket.connected) {
      socket.emit('typing', {
        conversationId: selectedConversation.id,
      });
    }
  }, [selectedConversation]);

  // Delete a conversation and its messages (backend allows company ADMIN only).
  const deleteConversation = useCallback(
    async (conversationId: string): Promise<boolean> => {
      setDeletingId(conversationId);
      setError('');

      try {
        const response = await fetch(
          `${API_URL}/chat/conversations/${encodeURIComponent(conversationId)}`,
          { method: 'DELETE', credentials: 'include' },
        );

        if (!response.ok) {
          const data: unknown = await response.json().catch(() => null);
          const message =
            typeof data === 'object' &&
            data !== null &&
            'message' in data &&
            typeof data.message === 'string'
              ? data.message
              : 'Could not delete the conversation.';
          throw new Error(
            response.status === 403
              ? 'Only company admins can delete conversations.'
              : message,
          );
        }

        removeConversationFromState(conversationId);
        return true;
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Could not delete the conversation.',
        );
        return false;
      } finally {
        setDeletingId(null);
      }
    },
    [removeConversationFromState],
  );

  return {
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
    unreadCounts,
  };
}

