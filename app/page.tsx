"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "./components/Navbar";
import ProductsSection from "./components/ProductsSection";
import PlansSection from "./components/PlansSection";
import CreateCompanyForm from "./components/CreateCompanyForm";
import LoginForm from "./components/LoginForm";
import RegisterForm from "./components/RegisterForm";

type AuthMode = "login" | "register" | null;

export default function HomePage() {
  const [authMode, setAuthMode] = useState<AuthMode>(null);
  const router = useRouter();

  useEffect(() => {
    function openLogin() {
      setAuthMode("login");
    }

    function openRegister() {
      setAuthMode("register");
    }

    window.addEventListener("companyhub-open-login", openLogin);
    window.addEventListener("companyhub-open-register", openRegister);

    return () => {
      window.removeEventListener("companyhub-open-login", openLogin);
      window.removeEventListener("companyhub-open-register", openRegister);
    };
  }, []);

  function handleLoginSuccess(redirectTo: string | null) {
    setAuthMode(null);
    window.dispatchEvent(new Event("companyhub-auth-changed"));

    // ADMIN → dashboard, TEAM_MEMBER → company chat, CUSTOMER → stay here.
    if (redirectTo) {
      router.push(redirectTo);
      return;
    }

    router.refresh();
  }

  function handleRegisterSuccess() {
    setAuthMode("login");
  }

  return (
    <main className="min-h-screen bg-cream text-gray-900">
      <Navbar
        onLogin={() => setAuthMode("login")}
        onRegister={() => setAuthMode("register")}
      />

      {/* Hero */}
      <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-forest-800 via-forest-700 to-forest-900 px-6 py-14 text-white sm:px-12 sm:py-20">
          {/* Decorative shapes */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-forest-500/30 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-32 right-1/3 size-80 rounded-full bg-amber-200/10 blur-3xl"
          />

          <div className="relative grid items-end gap-10 lg:grid-cols-[1fr_auto]">
            <div className="max-w-2xl">
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-forest-200">
                Welcome to CompanyHub
              </p>

              <h1 className="mt-4 text-4xl font-semibold leading-[1.1] sm:text-6xl">
                Discover{" "}
                <span className="font-serif text-5xl font-normal italic sm:text-7xl">
                  products
                </span>{" "}
                from companies you trust
              </h1>

              <p className="mt-5 max-w-lg text-sm leading-6 text-forest-100/80 sm:text-base">
                Explore products, chat with businesses in real time, or
                choose a plan to start your own company.
              </p>

              <a
                href="#products"
                className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-forest-800 transition hover:bg-forest-50"
              >
                Shop now <span aria-hidden="true">→</span>
              </a>
            </div>

            <div className="w-fit rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-md">
              <p className="text-xs leading-5 text-forest-100">
                Real-time.
                <br />
                Friendly.
                <br />
                Direct.
              </p>
              <p className="mt-6 font-serif text-5xl italic">24/7</p>
              <p className="mt-1 text-xs text-forest-200">
                live chat with companies
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <ProductsSection />

        <div className="border-t border-forest-100">
          <PlansSection />
        </div>

        <div id="my-company" className="border-t border-forest-100 py-16">
          <div className="mb-8 text-center">
            <p className="text-sm text-gray-500">Business workspace</p>
            <h2 className="mt-1 text-3xl font-semibold text-gray-900">
              Your{" "}
              <span className="font-serif text-4xl font-normal italic text-forest-700">
                Company
              </span>
            </h2>
            <p className="mt-2 text-gray-600">
              Create your company with an active Paid plan, then manage
              your products and team from your dashboard.
            </p>
          </div>

          <CreateCompanyForm />
        </div>
      </div>

      {authMode && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-forest-900/60 p-4 backdrop-blur-sm"
          onClick={() => setAuthMode(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={authMode === "login" ? "Login" : "Register"}
            className="relative grid max-h-[90vh] w-full max-w-md overflow-hidden rounded-[2rem] bg-white shadow-2xl md:max-w-3xl md:grid-cols-[1fr_1.15fr]"
            onClick={(event) => event.stopPropagation()}
          >
            {/* Brand panel (desktop only), matching the home hero */}
            <div className="relative hidden overflow-hidden bg-gradient-to-br from-forest-800 via-forest-700 to-forest-900 p-8 text-white md:flex md:flex-col md:justify-between">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-forest-500/30 blur-3xl"
              />
              <p className="relative text-xl font-semibold">
                Company
                <span className="font-serif text-2xl font-normal italic text-forest-200">
                  Hub
                </span>
              </p>

              <div className="relative">
                <p className="text-2xl font-semibold leading-tight">
                  {authMode === "login" ? "Good to see you" : "Join a"}{" "}
                  <span className="font-serif text-3xl font-normal italic">
                    {authMode === "login" ? "again" : "greener marketplace"}
                  </span>
                </p>
                <p className="mt-3 text-sm text-forest-100/80">
                  Discover products and chat with companies in real time.
                </p>
              </div>
            </div>

            <div className="relative overflow-y-auto p-6 sm:p-8">
              <button
                type="button"
                onClick={() => setAuthMode(null)}
                aria-label="Close"
                className="absolute right-4 top-4 flex size-9 items-center justify-center rounded-full text-xl text-gray-500 transition hover:bg-forest-50 hover:text-gray-900"
              >
                &times;
              </button>

              {authMode === "login" ? (
                <LoginForm
                  onSuccess={handleLoginSuccess}
                  onSwitchToRegister={() => setAuthMode("register")}
                />
              ) : (
                <RegisterForm
                  onSuccess={handleRegisterSuccess}
                  onSwitchToLogin={() => setAuthMode("login")}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
