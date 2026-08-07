"use client";

import { BrainCircuit, Lock } from "lucide-react";
import { FormEvent, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

function LoginForm() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const autoSubmitted = useRef(false);

  const submitPassword = useCallback(
    async (value: string) => {
      if (!value) return;

      setError(null);
      setIsLoading(true);

      try {
        const response = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password: value }),
        });

        if (!response.ok) {
          const payload = (await response.json().catch(() => null)) as { error?: string } | null;
          setError(payload?.error ?? "Incorrect password.");
          return;
        }

        router.replace("/");
      } catch {
        setError("Something went wrong. Please try again.");
      } finally {
        setIsLoading(false);
      }
    },
    [router]
  );

  // Supports linking in with `?password=...` (e.g. from a portfolio site) so visitors
  // land straight in the app instead of typing the password by hand.
  useEffect(() => {
    if (autoSubmitted.current) return;
    const fromQuery = searchParams.get("password");
    if (!fromQuery) return;
    autoSubmitted.current = true;

    // Drop the password out of the visible URL/history immediately, before submitting,
    // so it doesn't linger in the address bar any longer than necessary.
    window.history.replaceState(null, "", "/login");

    setPassword(fromQuery);
    void submitPassword(fromQuery);
  }, [searchParams, submitPassword]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!password || isLoading) return;
    void submitPassword(password);
  }

  return (
    <main className="relative z-10 flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-signal/20 bg-signal/[0.08]">
            <BrainCircuit className="h-6 w-6 text-signal" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-semibold text-white">Multi-Agent Research</h1>
          <p className="mt-2 text-sm text-fog/50">Enter the site password to continue.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="rounded-xl border border-white/10 bg-white/[0.04] p-6 shadow-command backdrop-blur">
            <label htmlFor="password" className="mb-2 block text-sm font-medium text-fog">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" aria-hidden="true" />
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
                autoComplete="current-password"
                placeholder="••••••••••••"
                disabled={isLoading}
                className="w-full rounded-lg border border-white/10 bg-white/[0.045] py-3 pl-10 pr-4 text-sm text-white outline-none placeholder:text-white/25 focus:border-signal/40 focus:ring-1 focus:ring-signal/20 disabled:opacity-50"
              />
            </div>

            {error && (
              <p className="mt-2.5 text-xs text-red-300/90">{error}</p>
            )}

            <button
              type="submit"
              disabled={isLoading || !password}
              className="mt-4 w-full rounded-lg bg-signal py-3 text-sm font-medium text-ink transition hover:bg-white disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/40"
            >
              {isLoading ? "Checking…" : "Continue"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
