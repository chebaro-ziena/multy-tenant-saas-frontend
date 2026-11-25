import type { Message, MessageSenderRole } from '../types/chat.types';

interface Props {
  message: Message;
  customerId: string;
}

const ROLE_LABELS: Record<MessageSenderRole, string> = {
  ADMIN: 'Admin',
  TEAM_MEMBER: 'Team member',
  CUSTOMER: 'Customer',
};

export default function MessageBubble({
  message,
  customerId,
}: Props) {
  // Company side (admin or team member) on the right, customer on the left.
  const isCompany = message.senderId !== customerId;

  const time = new Date(message.createdAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  // Shows which staff member answered, e.g. "Sara · Team member".
  const senderLabel =
    isCompany && message.sender
      ? `${message.sender.name} · ${ROLE_LABELS[message.sender.role]}`
      : null;

  return (
    <div className={`flex ${isCompany ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-3 ${
          isCompany
            ? 'rounded-br-sm bg-forest-700 text-white'
            : 'rounded-bl-sm bg-forest-50'
        }`}
      >
        {senderLabel && (
          <p className="mb-1 text-[11px] font-semibold text-forest-100">
            {senderLabel}
          </p>
        )}

        <p className="whitespace-pre-wrap break-words text-sm">
          {message.content}
        </p>

        <p
          className={`mt-2 text-right text-[10px] ${
            isCompany ? 'text-white/60' : 'text-gray-400'
          }`}
        >
          {time}
        </p>
      </div>
    </div>
  );
}
