'use client';

import { useState, type FormEvent } from 'react';

import {
  COMPANY_ROLES,
  type AddTeamMemberInput,
  type CompanyRole,
} from '../types/team.types';
import { formatRole } from './formatRole';

type Props = {
  onAdd: (
    input: AddTeamMemberInput,
  ) => Promise<{ ok: true } | { ok: false; error: string }>;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AddMemberForm({ onAdd }: Props) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<CompanyRole>('TEAM_MEMBER');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const trimmed = email.trim().toLowerCase();

    if (!EMAIL_PATTERN.test(trimmed)) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    setError('');

    const result = await onAdd({ email: trimmed, role });

    setSubmitting(false);

    if (result.ok) {
      setEmail('');
      setRole('TEAM_MEMBER');
    } else {
      setError(result.error);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="mt-8 rounded-2xl border border-forest-100 bg-white p-5"
    >
      <h2 className="font-semibold">Add member</h2>
      <p className="mt-1 text-sm text-gray-500">
        The user must already have a registered account.
      </p>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor="team-email">
          Email
        </label>
        <input
          id="team-email"
          type="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (error) setError('');
          }}
          placeholder="member@example.com"
          disabled={submitting}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'team-add-error' : undefined}
          className="min-w-0 flex-1 rounded-xl border border-forest-100 bg-cream px-4 py-3 text-sm outline-none focus:border-forest-200 disabled:opacity-50"
        />

        <label className="sr-only" htmlFor="team-role">
          Role
        </label>
        <select
          id="team-role"
          value={role}
          onChange={(event) => setRole(event.target.value as CompanyRole)}
          disabled={submitting}
          className="rounded-xl border border-forest-100 bg-cream px-4 py-3 text-sm outline-none focus:border-forest-200 disabled:opacity-50"
        >
          {COMPANY_ROLES.map((option) => (
            <option key={option} value={option}>
              {formatRole(option)}
            </option>
          ))}
        </select>

        <button
          type="submit"
          disabled={submitting || !email.trim()}
          className="rounded-full bg-forest-700 text-white px-5 py-3 text-sm font-semibold hover:bg-forest-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? 'Adding...' : 'Add member'}
        </button>
      </div>

      {error && (
        <p id="team-add-error" role="alert" className="mt-3 text-sm text-red-600">
          {error}
        </p>
      )}
    </form>
  );
}
