"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { registerSchema } from "@/lib/validations/auth";

type AccountIntent = "buyer" | "seller" | "both";

const accountOptions: {
  value: AccountIntent;
  title: string;
  description: string;
}[] = [
  {
    value: "buyer",
    title: "Buyer",
    description: "Discover software and manage your licenses.",
  },
  {
    value: "seller",
    title: "Seller",
    description: "Apply to offer software through the marketplace.",
  },
  {
    value: "both",
    title: "Both",
    description: "Buy software and apply to become a seller.",
  },
];

export default function RegisterPage() {
  const router = useRouter();
  const [accountIntent, setAccountIntent] = useState<AccountIntent>("buyer");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [confirmationSent, setConfirmationSent] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    const formData = new FormData(event.currentTarget);
    const parsed = registerSchema.safeParse({
      fullName: formData.get("fullName"),
      email: formData.get("email"),
      accountIntent,
      password: formData.get("password"),
      confirmPassword: formData.get("confirmPassword"),
      acceptTerms: formData.get("acceptTerms") === "on",
    });

    if (!parsed.success) {
      setErrorMessage(
        parsed.error.issues[0]?.message ?? "Please check your information."
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const supabase = createClient();
      const nextPath =
        parsed.data.accountIntent === "buyer" ? "/" : "/vendor/onboarding";

      const { data, error } = await supabase.auth.signUp({
        email: parsed.data.email,
        password: parsed.data.password,
        options: {
          data: {
            full_name: parsed.data.fullName,
            account_intent: parsed.data.accountIntent,
            seller_workspace_requested:
              parsed.data.accountIntent !== "buyer",
          },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
        },
      });

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      if (data.session) {
        router.replace(nextPath);
        router.refresh();
        return;
      }

      setConfirmationSent(true);
    } catch {
      setErrorMessage(
        "Registration could not be completed. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (confirmationSent) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FAFAF7] px-5 py-12 text-[#172A23]">
        <section className="w-full max-w-lg border border-[#E7E5DB] bg-white p-8 text-center shadow-sm sm:p-12">
          <Link
            href="/"
            className="mx-auto flex h-14 w-[220px] items-center justify-center"
          >
            <Image
              src="/branding/nusa-dhipa-marketplace-logo.png"
              alt="NUSA-DHIPA Software Marketplace"
              width={440}
              height={116}
              priority
              className="h-full w-full object-contain"
            />
          </Link>
          <p className="mt-10 text-[10px] font-bold tracking-[0.24em] text-[#A18450]">
            EMAIL VERIFICATION
          </p>
          <h1 className="mt-4 font-serif text-3xl text-[#193F32]">
            Check your inbox.
          </h1>
          <p className="mt-4 text-sm leading-7 text-[#707A72]">
            We have received your registration. Please open the confirmation
            link sent to your email address to activate your account.
          </p>
          <Link
            href="/login"
            className="mt-8 inline-flex bg-[#174D3D] px-7 py-4 text-[10px] font-bold tracking-wide text-white transition hover:bg-[#23644E]"
          >
            CONTINUE TO SIGN IN
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FAFAF7] text-[#172A23]">
      <div className="border-b border-[#E8E6DD] bg-[#103F32] px-5 py-2 text-center text-[10px] font-medium tracking-[0.2em] text-[#E9D9B6]">
        NUSA-DHIPA SOFTWARE MARKETPLACE
      </div>

      <header className="border-b border-[#E9E7DF] bg-[#FAFAF7]">
        <div className="mx-auto flex h-[78px] max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link
            href="/"
            aria-label="NUSA-DHIPA Software Marketplace home"
            className="relative flex h-[58px] w-[210px] shrink-0 items-center sm:w-[250px]"
          >
            <Image
              src="/branding/nusa-dhipa-marketplace-logo.png"
              alt="NUSA-DHIPA Software Marketplace"
              fill
              priority
              sizes="(max-width: 640px) 210px, 250px"
              className="object-contain object-left"
            />
          </Link>
          <nav className="flex items-center gap-6 text-xs font-semibold text-[#59665F]">
            <Link href="/" className="transition hover:text-[#A18450]">
              Marketplace
            </Link>
            <Link href="/login" className="transition hover:text-[#A18450]">
              Sign In
            </Link>
          </nav>
        </div>
      </header>

      <div className="mx-auto grid min-h-[calc(100vh-111px)] max-w-7xl lg:grid-cols-[0.95fr_1.05fr]">
        <section className="relative flex flex-col justify-center overflow-hidden bg-[#103F32] px-7 py-16 text-white sm:px-12 lg:px-16">
          <div className="pointer-events-none absolute -right-28 top-1/4 h-80 w-80 rounded-full border border-[#D8C49A]/15" />
          <div className="pointer-events-none absolute -right-16 top-[30%] h-56 w-56 rounded-full border border-[#D8C49A]/20" />

          <div className="relative z-10 max-w-xl">
            <p className="text-[10px] font-bold tracking-[0.28em] text-[#D8C49A]">
              NUSA-DHIPA DIGITAL ECOSYSTEM
            </p>
            <h1 className="mt-7 font-serif text-5xl leading-[1.08] tracking-tight sm:text-6xl">
              Discover.
              <br />
              <span className="italic text-[#D8C49A]">Connect.</span>
              <br />
              Trade. Innovate.
            </h1>
            <p className="mt-8 max-w-md text-sm leading-7 text-[#D5E0D9]">
              Join a digital commerce ecosystem connecting technology creators,
              independent providers, and businesses. One account gives you
              access to discover software and grow your digital opportunities.
            </p>

            <div className="mt-14 grid max-w-md grid-cols-3 border-y border-white/15 py-5">
              <div>
                <p className="font-serif text-2xl text-[#D8C49A]">01</p>
                <p className="mt-2 text-[9px] font-semibold tracking-[0.15em] text-[#D5E0D9]">
                  DISCOVER
                </p>
              </div>
              <div className="border-l border-white/15 pl-5">
                <p className="font-serif text-2xl text-[#D8C49A]">02</p>
                <p className="mt-2 text-[9px] font-semibold tracking-[0.15em] text-[#D5E0D9]">
                  CONNECT
                </p>
              </div>
              <div className="border-l border-white/15 pl-5">
                <p className="font-serif text-2xl text-[#D8C49A]">03</p>
                <p className="mt-2 text-[9px] font-semibold tracking-[0.15em] text-[#D5E0D9]">
                  INNOVATE
                </p>
              </div>
            </div>
          </div>

          <p className="relative z-10 mt-16 text-[9px] font-medium tracking-[0.2em] text-[#D8C49A]/80">
            TECHNOLOGY · BUSINESS · INNOVATION
          </p>
        </section>

        <section className="flex items-center justify-center px-5 py-14 sm:px-10 lg:px-14">
          <div className="w-full max-w-xl">
            <p className="text-[10px] font-bold tracking-[0.24em] text-[#A18450]">
              CREATE YOUR ACCOUNT
            </p>
            <h2 className="mt-3 font-serif text-4xl text-[#193F32] sm:text-[42px]">
              One account. Multiple opportunities.
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#788079]">
              Create your NUSA-DHIPA account to get started.
            </p>

            <form onSubmit={handleSubmit} className="mt-9 space-y-5">
              <div>
                <label
                  htmlFor="fullName"
                  className="mb-2 block text-xs font-semibold text-[#344B40]"
                >
                  Full Name
                </label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  required
                  minLength={2}
                  maxLength={120}
                  placeholder="Enter your full name"
                  className="w-full border border-[#DDE0D7] bg-white px-4 py-3.5 text-sm text-[#244438] outline-none transition placeholder:text-[#A0A69F] focus:border-[#8F9F8F] focus:ring-2 focus:ring-[#174D3D]/10"
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-xs font-semibold text-[#344B40]"
                >
                  Email Address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={255}
                  placeholder="you@example.com"
                  className="w-full border border-[#DDE0D7] bg-white px-4 py-3.5 text-sm text-[#244438] outline-none transition placeholder:text-[#A0A69F] focus:border-[#8F9F8F] focus:ring-2 focus:ring-[#174D3D]/10"
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="password"
                    className="mb-2 block text-xs font-semibold text-[#344B40]"
                  >
                    Password
                  </label>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={10}
                    maxLength={128}
                    placeholder="Minimum 10 characters"
                    className="w-full border border-[#DDE0D7] bg-white px-4 py-3.5 text-sm text-[#244438] outline-none transition placeholder:text-[#A0A69F] focus:border-[#8F9F8F] focus:ring-2 focus:ring-[#174D3D]/10"
                  />
                </div>
                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="mb-2 block text-xs font-semibold text-[#344B40]"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={10}
                    maxLength={128}
                    placeholder="Repeat your password"
                    className="w-full border border-[#DDE0D7] bg-white px-4 py-3.5 text-sm text-[#244438] outline-none transition placeholder:text-[#A0A69F] focus:border-[#8F9F8F] focus:ring-2 focus:ring-[#174D3D]/10"
                  />
                </div>
              </div>

              <fieldset>
                <legend className="mb-3 text-xs font-semibold text-[#344B40]">
                  HOW WOULD YOU LIKE TO USE NUSA-DHIPA?
                </legend>
                <div className="grid gap-3 sm:grid-cols-3">
                  {accountOptions.map((option) => {
                    const selected = accountIntent === option.value;
                    return (
                      <label
                        key={option.value}
                        className={`flex cursor-pointer gap-3 border p-4 transition ${
                          selected
                            ? "border-[#174D3D] bg-[#F0F3ED] ring-1 ring-[#174D3D]/15"
                            : "border-[#DDE0D7] bg-white hover:border-[#B9A477]"
                        }`}
                      >
                        <input
                          type="radio"
                          name="accountIntent"
                          value={option.value}
                          checked={selected}
                          onChange={() => setAccountIntent(option.value)}
                          className="mt-0.5 accent-[#174D3D]"
                        />
                        <span>
                          <span className="block text-xs font-bold text-[#244438]">
                            {option.title}
                          </span>
                          <span className="mt-1 block text-[10px] leading-5 text-[#788079]">
                            {option.description}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
                <p className="mt-3 text-[10px] leading-5 text-[#858C85]">
                  All accounts can buy software. Seller access requires onboarding,
                  verification, and admin approval. You can apply to become a seller later.
                </p>
              </fieldset>

              <label className="flex items-start gap-3 text-xs leading-5 text-[#69756D]">
                <input
                  type="checkbox"
                  name="acceptTerms"
                  required
                  className="mt-0.5 accent-[#174D3D]"
                />
                <span>
                  I agree to the NUSA-DHIPA Terms of Service and Privacy Policy.
                </span>
              </label>

              {errorMessage && (
                <p
                  role="alert"
                  className="border border-red-200 bg-red-50 px-4 py-3 text-xs leading-5 text-red-700"
                >
                  {errorMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-3 bg-[#174D3D] px-6 py-4 text-xs font-bold tracking-[0.12em] text-white transition hover:bg-[#23644E] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "CREATING ACCOUNT..." : "CREATE ACCOUNT"}
                {!isSubmitting && <span className="text-[#D8C49A]">↗</span>}
              </button>
            </form>

            <p className="mt-7 text-center text-xs text-[#788079]">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-bold text-[#8B7046] hover:text-[#174D3D]"
              >
                Sign In
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
