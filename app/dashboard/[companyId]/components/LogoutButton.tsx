
'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

export default function LogoutButton() {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);

    try {
      const response = await fetch(`${API_URL}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Could not log out. Please try again.');
      }

      router.replace('/');
      router.refresh();
    } catch (error) {
      window.alert(
        error instanceof Error ? error.message : 'Logout failed.'
      );
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loggingOut}
      className="mt-6 rounded-full border border-white/15 px-4 py-2.5 text-left text-sm text-forest-100 transition hover:bg-white/10 hover:text-white disabled:opacity-50 md:mt-auto"
    >
      {loggingOut ? 'Logging out...' : 'Log out'}
    </button>
  );
}
