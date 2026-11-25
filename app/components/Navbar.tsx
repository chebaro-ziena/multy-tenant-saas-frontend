
'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

interface NavbarProps {
  onLogin: () => void;
  onRegister: () => void;
}

interface CurrentUser {
  name?: string;
  email?: string;
}

export default function Navbar({ onLogin, onRegister }: NavbarProps) {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  

  useEffect(() => {
  let active = true;

  const checkUser = async () => {
    try {
      const response = await fetch(`${API_URL}/auth/me`, {
        credentials: 'include',
        cache: 'no-store',
      });

      if (!response.ok) {
        if (active) setUser(null);
        return;
      }

      const data = await response.json();

      if (active) setUser(data.user ?? null);
    } catch {
      if (active) setUser(null);
    } finally {
      if (active) setLoading(false);
    }
  };

  const handleAuthChanged = () => {
    void checkUser();
  };

  // Defer the initial check until after the effect runs.
  void Promise.resolve().then(() => {
    if (active) void checkUser();
  });

  window.addEventListener('companyhub-auth-changed', handleAuthChanged);

  return () => {
    active = false;
    window.removeEventListener(
      'companyhub-auth-changed',
      handleAuthChanged,
    );
  };
}, []);

  async function handleLogout() {
    setLoggingOut(true);

    try {
      const response = await fetch(`${API_URL}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Logout failed. Please try again.');
      }

      setUser(null);
      window.dispatchEvent(new Event('companyhub-auth-changed'));
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Logout failed.');
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <nav className="sticky top-0 z-50 border-b border-forest-100/70 bg-cream/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <Link href="/" className="text-xl font-semibold text-forest-800">
          Company<span className="font-serif text-2xl font-normal italic">Hub</span>
        </Link>

        <div className="flex items-center gap-3 sm:gap-6">
          <Link
            href="#products"
            className="hidden text-sm text-gray-600 hover:text-forest-700 sm:inline"
          >
            Products
          </Link>

          <Link
            href="#plans"
            className="hidden text-sm text-gray-600 hover:text-forest-700 sm:inline"
          >
            Plans
          </Link>

          {!loading && user ? (
            <>
              <span className="max-w-32 truncate text-sm font-medium text-gray-700 sm:max-w-48">
                {user.name || user.email || 'Logged in'}
              </span>

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="rounded-full border border-forest-200 px-4 py-2 text-sm font-medium text-forest-800 hover:bg-forest-50 disabled:opacity-50"
              >
                {loggingOut ? 'Logging out...' : 'Logout'}
              </button>
            </>
          ) : !loading ? (
            <>
              <button
                type="button"
                onClick={onLogin}
                className="text-sm font-medium text-gray-700 hover:text-forest-700"
              >
                Login
              </button>

              <button
                type="button"
                onClick={onRegister}
                className="rounded-full bg-forest-700 px-5 py-2 text-sm font-medium text-white hover:bg-forest-800"
              >
                Register
              </button>
            </>
          ) : null}
        </div>
      </div>
    </nav>
  );
}

