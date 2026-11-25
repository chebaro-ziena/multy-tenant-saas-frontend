
'use client';

import { FormEvent, useState } from 'react';
import { isRateLimited, rateLimitMessage } from '../lib/rateLimit';
import { fetchMe, getPostLoginPath } from '../lib/auth';

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

/**
 * Fallback for company owners without an ADMIN membership row (e.g. companies
 * created before memberships existed): their paid subscription is linked to
 * the company, which is the same rule the home page "Go to dashboard" card uses.
 * The dashboard still verifies access on load.
 */
async function getSubscriptionDashboardPath(): Promise<string | null> {
  try {
    const response = await fetch(`${API_URL}/subscriptions/me`, {
      credentials: 'include',
    });
    if (!response.ok) return null;

    const data = (await response.json()) as {
      subscription?: { companyId?: string | null } | null;
    };
    const companyId = data.subscription?.companyId;

    return companyId ? `/dashboard/${companyId}` : null;
  } catch {
    return null;
  }
}

interface LoginFormProps {
  /** redirectTo is null for customers (keep the existing experience). */
  onSuccess: (redirectTo: string | null) => void;
  onSwitchToRegister: () => void;
}

export default function LoginForm({
  onSuccess,
  onSwitchToRegister,
}: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await response.json().catch(() => ({}));

      if (isRateLimited(response)) {
        throw new Error(rateLimitMessage('login'));
      }

      if (!response.ok) {
        throw new Error(
          Array.isArray(data.message)
            ? data.message.join(', ')
            : data.message || 'Login failed.',
        );
      }

      // Confirm the cookie works and read the real memberships for routing.
      const me = await fetchMe().catch(() => {
        throw new Error(
          'Login succeeded, but the session could not be verified.',
        );
      });

      setPassword('');
      onSuccess(getPostLoginPath(me) ?? (await getSubscriptionDashboardPath()));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Something went wrong.',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h2 className="text-3xl font-semibold text-gray-900">
        Welcome{" "}
        <span className="font-serif text-4xl font-normal italic text-forest-700">
          back
        </span>
      </h2>
      <p className="mt-2 text-sm text-gray-500">
        Sign in to your company workspace.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="login-email" className="mb-2 block text-sm font-medium text-gray-700">
            Email address
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            required
            maxLength={255}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-forest-100 bg-cream px-4 py-3 text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-forest-500 focus:bg-white focus:ring-4 focus:ring-forest-100"
            placeholder="you@example.com"
          />
        </div>

        <div>
          <label htmlFor="login-password" className="mb-2 block text-sm font-medium text-gray-700">
            Password
          </label>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            required
            maxLength={72}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-forest-100 bg-cream px-4 py-3 text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-forest-500 focus:bg-white focus:ring-4 focus:ring-forest-100"
            placeholder="Your password"
          />
        </div>

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-forest-700 px-4 py-3 font-semibold text-white transition hover:bg-forest-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? 'Signing in...' : 'Sign in'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-500">
        Don&apos;t have an account?{' '}
        <button
          type="button"
          onClick={onSwitchToRegister}
          className="font-semibold text-forest-700 underline-offset-4 hover:underline"
        >
          Create account
        </button>
      </p>
    </div>
  );
}
