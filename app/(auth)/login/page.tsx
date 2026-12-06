"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { loginSchema } from "@/lib/validations/auth";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const validation = loginSchema.safeParse({
      email: email.trim(),
      password,
    });

    if (!validation.success) {
      setError(validation.error.issues[0]?.message ?? "Please check your input.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      const { error: loginError } = await supabase.auth.signInWithPassword({
        email: validation.data.email,
        password: validation.data.password,
      });

      if (loginError) {
        setError(
          loginError.message.toLowerCase().includes("email not confirmed")
            ? "Please confirm your email address before signing in."
            : "Invalid email or password. Please try again."
        );
        return;
      }

      const requestedPath = new URLSearchParams(window.location.search).get("next");
      const destination =
        requestedPath?.startsWith("/") &&
        !requestedPath.startsWith("//") &&
        !requestedPath.includes("\\")
          ? requestedPath
          : "/";

      router.replace(destination);
      router.refresh();
    } catch {
      setError("Unable to sign in right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#fafaf7] text-[#172a23]">
      <div className="h-1 bg-[#174d3d]" />

      <div className="border-b border-[#e8e2d5] bg-[#fafaf7]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
          <Link href="/" aria-label="NUSA-DHIPA Marketplace home">
            <Image
              src="/branding/nusa-dhipa-marketplace-logo.png"
              alt="NUSA-DHIPA Software Marketplace"
              width={220}
              height={64}
              priority
              className="h-12 w-auto object-contain"
            />
          </Link>

          <div className="flex items-center gap-6 text-sm">
            <Link href="/" className="font-medium text-[#174d3d] hover:text-[#a18450]">
              Marketplace
            </Link>
            <Link
              href="/register"
              className="rounded-full border border-[#174d3d] px-5 py-2.5 font-semibold text-[#174d3d] transition hover:bg-[#174d3d] hover:text-white"
            >
              Create Account
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto grid min-h-[calc(100vh-105px)] max-w-7xl items-center gap-12 px-6 py-14 lg:grid-cols-2 lg:gap-20 lg:px-10">
        <section className="max-w-xl">
          <p className="mb-5 text-xs font-bold tracking-[0.28em] text-[#a18450]">
            NUSA-DHIPA DIGITAL ECOSYSTEM
          </p>

          <h1 className="font-serif text-5xl leading-[1.12] tracking-tight text-[#174d3d] sm:text-6xl">
            Welcome
            <br />
            <span className="italic text-[#a18450]">back.</span>
          </h1>

          <div className="my-8 h-px w-20 bg-[#b99b66]" />

          <p className="max-w-md text-lg leading-8 text-[#65736c]">
            Your digital commerce journey continues here. Discover software,
            manage your purchases, and access your seller workspace from one
            account.
          </p>

          <p className="mt-10 text-sm font-semibold tracking-wide text-[#174d3d]">
            DISCOVER. CONNECT. TRADE. INNOVATE.
          </p>
        </section>

        <section className="mx-auto w-full max-w-md">
          <div className="rounded-2xl border border-[#e8e2d5] bg-white p-7 shadow-[0_20px_60px_rgba(23,42,35,0.07)] sm:p-10">
            <p className="mb-3 text-xs font-bold tracking-[0.22em] text-[#a18450]">
              YOUR NUSA-DHIPA ACCOUNT
            </p>

            <h2 className="font-serif text-3xl text-[#174d3d]">
              Sign In
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#718078]">
              Access your account and continue where you left off.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-[#263b32]"
                >
                  Email Address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-lg border border-[#dedfd8] bg-[#fdfdfa] px-4 py-3.5 text-sm outline-none transition placeholder:text-[#a4aaa4] focus:border-[#174d3d] focus:ring-2 focus:ring-[#174d3d]/10"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-semibold text-[#263b32]"
                >
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-lg border border-[#dedfd8] bg-[#fdfdfa] px-4 py-3.5 text-sm outline-none transition placeholder:text-[#a4aaa4] focus:border-[#174d3d] focus:ring-2 focus:ring-[#174d3d]/10"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-[#174d3d] px-5 py-4 text-sm font-bold tracking-wide text-white transition hover:bg-[#103f32] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "SIGNING IN..." : "SIGN IN"}
              </button>
            </form>

            <div className="mt-7 border-t border-[#eeeae1] pt-6 text-center">
              <p className="text-sm text-[#718078]">
                Don&apos;t have an account?{" "}
                <Link
                  href="/register"
                  className="font-bold text-[#174d3d] hover:text-[#a18450]"
                >
                  Create Account
                </Link>
              </p>
            </div>
          </div>

          <p className="mt-6 text-center text-xs leading-6 text-[#8b958e]">
            One account. Multiple opportunities.
            <br />
            NUSA-DHIPA Software Marketplace
          </p>
        </section>
      </div>
    </main>
  );
}
