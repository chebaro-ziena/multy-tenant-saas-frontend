"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { emitWithAck, getChatSocket } from "../lib/socket";
import { useMessageSound } from "../lib/useMessageSound";
import type { Socket } from "socket.io-client";

import CustomerChatWindow, {
  type ChatMessage,
} from "./components/CustomerChatWindow";

import CustomerChatInput from "./components/CustomerChatInput";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

interface SendMessageAck {
  success: boolean;
  message?: ChatMessage;
}

interface TypingEvent {
  conversationId: string;
  userId: string;
}

// Subscribe to Socket.IO connection changes.
function subscribeToSocket(callback: () => void) {
  const socket = getChatSocket();

  socket.on("connect", callback);
  socket.on("disconnect", callback);

  return () => {
    socket.off("connect", callback);
    socket.off("disconnect", callback);
  };
}

function getSocketSnapshot() {
  return getChatSocket().connected;
}

function getSocketServerSnapshot() {
  return false;
}

function CustomerChatContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const conversationId = searchParams.get("conversationId");

  const connected = useSyncExternalStore(
    subscribeToSocket,
    getSocketSnapshot,
    getSocketServerSnapshot
  );

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [currentUserId, setCurrentUserId] = useState("");
  const [messageInput, setMessageInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [companyTyping, setCompanyTyping] = useState(false);
  const [error, setError] = useState("");
  // Set when a company admin deletes this conversation while it's open.
  const [deleted, setDeleted] = useState(false);

  const socketRef = useRef<Socket | null>(null);
  const currentUserIdRef = useRef("");
  const typingTimeoutRef =
    useRef<ReturnType<typeof setTimeout> | null>(null);

  const playMessageSound = useMessageSound();

  // Add a message without creating duplicates.
  const addMessage = useCallback((message: ChatMessage) => {
    setMessages((previous) => {
      if (previous.some((item) => item.id === message.id)) {
        return previous;
      }

      return [...previous, message];
    });
  }, []);

  // Load authenticated user and conversation messages.
  useEffect(() => {
    if (!conversationId) return;

    const controller = new AbortController();

    async function loadConversation() {
      try {
        const [userResponse, messagesResponse] = await Promise.all([
          fetch(`${API_URL}/auth/me`, {
            credentials: "include",
            signal: controller.signal,
          }),

          fetch(
            `${API_URL}/chat/conversations/${conversationId}/messages`,
            {
              credentials: "include",
              signal: controller.signal,
            }
          ),
        ]);

        if (controller.signal.aborted) return;

        if (
          userResponse.status === 401 ||
          messagesResponse.status === 401
        ) {
          router.push("/login");
          return;
        }

        if (!userResponse.ok || !messagesResponse.ok) {
          throw new Error("Unable to load this conversation.");
        }

        const userData = await userResponse.json();
        const messagesData = await messagesResponse.json();

        if (controller.signal.aborted) return;

        // /auth/me returns { user: { userId, ... } }.
        const userId: string | undefined =
          userData.user?.userId ?? userData.user?.id;

        if (!userId) {
          throw new Error("User ID was not returned by the API.");
        }

        currentUserIdRef.current = userId;
        setCurrentUserId(userId);

        const items: ChatMessage[] = Array.isArray(messagesData)
          ? messagesData
          : messagesData.messages ?? [];

        setMessages(items);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load conversation."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadConversation();

    return () => controller.abort();
  }, [conversationId, router]);

  // Socket.IO connection and conversation events.
  useEffect(() => {
    if (!conversationId) return;

    const socket = getChatSocket();
    socketRef.current = socket;

    const joinConversation = () => {
      socket.emit("join_conversation", { conversationId });
    };

    const handleNewMessage = (message: ChatMessage) => {
      if (message.conversationId !== conversationId) return;

      addMessage(message);

      // Play sound only for incoming messages from the company.
      const userId = currentUserIdRef.current;
      if (userId && message.senderId !== userId) {
        playMessageSound(message.id);
      }
    };

    const handleTyping = (data: TypingEvent) => {
      if (data.conversationId !== conversationId) return;
      if (data.userId === currentUserIdRef.current) return;

      setCompanyTyping(true);

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      typingTimeoutRef.current = setTimeout(() => {
        setCompanyTyping(false);
      }, 2000);
    };

    socket.on("new_message", handleNewMessage);
    socket.on("typing", handleTyping);

    const handleConversationDeleted = (data: { conversationId: string }) => {
      if (data.conversationId === conversationId) {
        setDeleted(true);
      }
    };

    socket.on("conversation_deleted", handleConversationDeleted);

    if (socket.connected) {
      joinConversation();
    } else {
      socket.connect();
    }

    // Rejoin after reconnecting.
    socket.on("connect", joinConversation);

    return () => {
      socket.off("new_message", handleNewMessage);
      socket.off("typing", handleTyping);
      socket.off("conversation_deleted", handleConversationDeleted);
      socket.off("connect", joinConversation);

      if (socket.connected) {
        socket.emit("leave_conversation", { conversationId });
      }

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = null;
      }

      socketRef.current = null;
    };
  }, [conversationId, addMessage, playMessageSound]);

  // Send message through Socket.IO.
  const sendMessage = () => {
    const content = messageInput.trim();
    const socket = socketRef.current;

    if (
      !content ||
      !conversationId ||
      !socket?.connected ||
      sending
    ) {
      return;
    }

    setSending(true);
    setError("");

    void emitWithAck<SendMessageAck>(socket, "send_message", {
      conversationId,
      content,
    }).then((result) => {
      setSending(false);

      if (!result.ok || !result.data?.success) {
        // Show the backend's reason (e.g. rate limit) when it gives one
        setError(
          result.ok
            ? "Message could not be sent. Please try again."
            : result.message
        );
        return;
      }

      if (result.data.message) {
        addMessage(result.data.message);
      }

      setMessageInput("");
    });
  };

  // Notify the company representative while typing.
  const handleTyping = () => {
    if (!conversationId || !socketRef.current?.connected) {
      return;
    }

    socketRef.current.emit("typing", { conversationId });
  };

  if (!conversationId) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold">
            Conversation not found
          </h2>

          <p className="mt-2 text-gray-500">
            Please select a product and start a conversation.
          </p>

          <button
            onClick={() => router.push("/")}
            className="mt-4 rounded-full bg-forest-700 px-5 py-2.5 text-white hover:bg-forest-800"
          >
            Back to Home
          </button>
        </div>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-cream">
        <p className="text-gray-500">Loading conversation...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-cream px-4 py-8">
      <div className="mx-auto flex h-[80vh] max-w-4xl flex-col overflow-hidden rounded-[2rem] bg-white shadow-sm ring-1 ring-forest-100">

        {/* Chat Header */}
        <header className="flex items-center justify-between gap-3 bg-gradient-to-br from-forest-800 via-forest-700 to-forest-900 px-6 py-5 text-white">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.push("/")}
              aria-label="Back to home"
              className="flex size-9 shrink-0 items-center justify-center rounded-full border border-white/20 transition hover:bg-white/10"
            >
              <span aria-hidden="true">←</span>
            </button>

            <div>
              <h1 className="text-lg font-semibold">
                Company{" "}
                <span className="font-serif text-xl font-normal italic">
                  Support
                </span>
              </h1>

              <p className="text-xs text-forest-100/80">
                Ask us anything about our products.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5">
            <span
              className={`size-2 rounded-full ${
                connected ? "bg-emerald-300" : "bg-red-400"
              }`}
            />

            <span className="text-xs text-forest-50">
              {connected ? "Connected" : "Disconnected"}
            </span>
          </div>
        </header>

        {/* Chat Window */}
        <CustomerChatWindow
          messages={messages}
          currentUserId={currentUserId}
          companyTyping={companyTyping}
          error={error}
        />

        {/* Chat Input */}
        {deleted ? (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-forest-100 bg-cream px-5 py-4">
            <p role="status" className="text-sm text-gray-600">
              This conversation was deleted by the company.
            </p>
            <button
              type="button"
              onClick={() => router.push("/")}
              className="rounded-full bg-forest-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-800"
            >
              Back to products
            </button>
          </div>
        ) : (
          <CustomerChatInput
            value={messageInput}
            connected={connected}
            sending={sending}
            onChange={setMessageInput}
            onSend={sendMessage}
            onTyping={handleTyping}
          />
        )}
      </div>
    </main>
  );
}

export default function CustomerChatPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          Loading chat...
        </div>
      }
    >
      <CustomerChatContent />
    </Suspense>
  );
}
