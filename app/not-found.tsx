import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-cream px-4 text-gray-900">
      <div className="relative w-full max-w-xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-forest-800 via-forest-700 to-forest-900 px-6 py-14 text-center text-white sm:px-12">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-forest-500/30 blur-3xl"
        />
        <div className="relative">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-forest-200">
            Error 404
          </p>
          <h1 className="mt-4 font-serif text-6xl italic sm:text-7xl">
            Page not found
          </h1>
          <p className="mx-auto mt-5 max-w-sm text-sm leading-6 text-forest-100/80">
            The page you&apos;re looking for doesn&apos;t exist or may have been
            moved.
          </p>
          <Link
            href="/"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-forest-800 transition hover:bg-forest-50"
          >
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
