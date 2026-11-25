import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export function getChatSocket(): Socket {
  if (!socket) {
    socket = io(process.env.NEXT_PUBLIC_API_URL!, {
      withCredentials: true,
      autoConnect: false,
      transports: ['websocket'],
    });
  }

  return socket;
}

type WsExceptionPayload = { status?: string; message?: unknown };

export type EmitResult<T> =
  | { ok: true; data: T }
  | { ok: false; message: string };

/**
 * Emits an event expecting an ack. NestJS gateways report a thrown WsException
 * (e.g. the message rate limit) via an `exception` event instead of the ack,
 * so race both to surface the backend's reason immediately rather than waiting
 * for the timeout.
 */
export function emitWithAck<T>(
  target: Socket,
  event: string,
  payload: unknown,
  timeoutMs = 10_000,
): Promise<EmitResult<T>> {
  return new Promise((resolve) => {
    let settled = false;

    const finish = (result: EmitResult<T>) => {
      if (settled) return;
      settled = true;
      target.off('exception', handleException);
      resolve(result);
    };

    const handleException = (error: WsExceptionPayload) => {
      finish({
        ok: false,
        message:
          typeof error?.message === 'string' && error.message
            ? error.message
            : 'Request failed.',
      });
    };

    target.on('exception', handleException);

    target
      .timeout(timeoutMs)
      .emit(event, payload, (timeoutError: Error | null, data: T) => {
        if (timeoutError) {
          finish({ ok: false, message: 'Request timed out. Please try again.' });
          return;
        }
        finish({ ok: true, data });
      });
  });
}
