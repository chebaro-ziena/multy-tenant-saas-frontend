// Backend uses @nestjs/throttler, which answers with 429 Too Many Requests.
export const RATE_LIMIT_STATUS = 429;

const RATE_LIMIT_MESSAGES: Record<string, string> = {
  login: 'Too many sign-in attempts. Please wait a few minutes and try again.',
  register: 'Too many registration attempts. Please try again later.',
  default: 'Too many requests. Please slow down and try again shortly.',
};

export function isRateLimited(response: Response): boolean {
  return response.status === RATE_LIMIT_STATUS;
}

export function rateLimitMessage(
  context: keyof typeof RATE_LIMIT_MESSAGES = 'default',
): string {
  return RATE_LIMIT_MESSAGES[context] ?? RATE_LIMIT_MESSAGES.default;
}
