
'use client';

import { FormEvent, useState } from 'react';
import { isRateLimited, rateLimitMessage } from '../lib/rateLimit';

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

interface RegisterFormProps {
  onSuccess: () => void;
  onSwitchToLogin: () => void;
}

export default function RegisterForm({
  onSuccess,
  onSwitchToLogin,
}: RegisterFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (isRateLimited(response)) {
        throw new Error(rateLimitMessage('register'));
      }

      if (!response.ok) {
        throw new Error(
          Array.isArray(data.message)
            ? data.message.join(', ')
            : data.message || 'Registration failed.',
        );
      }

      // Verify the session established by registration.
      const sessionResponse = await fetch(`${API_URL}/auth/me`, {
        credentials: 'include',
      });

      if (!sessionResponse.ok) {
        throw new Error(
          'Account created, but the session could not be verified. Try signing in.',
        );
      }

      setPassword('');
      onSuccess();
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
        Create your{" "}
        <span className="font-serif text-4xl font-normal italic text-forest-700">
          account
        </span>
      </h2>
      <p className="mt-2 text-sm text-gray-500">
        Get started with your company workspace.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="register-name" className="mb-2 block text-sm font-medium text-gray-700">
            Full name
          </label>
          <input
            id="register-name"
            type="text"
            autoComplete="name"
            required
            minLength={2}
            maxLength={150}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-forest-100 bg-cream px-4 py-3 text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-forest-500 focus:bg-white focus:ring-4 focus:ring-forest-100"
            placeholder="Your name"
          />
        </div>

        <div>
          <label htmlFor="register-email" className="mb-2 block text-sm font-medium text-gray-700">
            Email address
          </label>
          <input
            id="register-email"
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
          <label htmlFor="register-password" className="mb-2 block text-sm font-medium text-gray-700">
            Password
          </label>
          <input
            id="register-password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={72}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-forest-100 bg-cream px-4 py-3 text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-forest-500 focus:bg-white focus:ring-4 focus:ring-forest-100"
            placeholder="At least 8 characters"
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
          {loading ? 'Creating account...' : 'Create account'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-500">
        Already have an account?{' '}
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="font-semibold text-forest-700 underline-offset-4 hover:underline"
        >
          Sign in
        </button>
      </p>
    </div>
  );
}

