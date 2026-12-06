import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SellerOnboardingForm from "@/components/vendor/seller-onboarding-form";

export const instant = false;

export default async function VendorOnboardingPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=%2Fvendor%2Fonboarding");
  }

  const { data: sellerProfile, error } = await supabase
    .from("seller_profiles")
    .select("display_name, status, rejection_reason")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    console.error("Seller onboarding status lookup failed:", error.code);
  }

  return (
    <main className="min-h-screen bg-[#fafaf7] text-[#172a23]">
      <div className="h-1 bg-[#174d3d]" />

      <header className="border-b border-[#e8e2d5]">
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
          <Link href="/" className="text-sm font-semibold text-[#174d3d] hover:text-[#a18450]">
            Back to Marketplace
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-6 py-12 sm:py-16">
        <p className="text-xs font-bold tracking-[0.24em] text-[#a18450]">
          NUSA-DHIPA SELLER WORKSPACE
        </p>
        <h1 className="mt-4 font-serif text-4xl leading-tight text-[#174d3d] sm:text-5xl">
          Become a Vendor
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-[#65736c]">
          Introduce your business or individual creator profile to the
          NUSA-DHIPA Software Marketplace. Complete your application to begin
          the seller verification process.
        </p>

        <section className="mt-10 rounded-2xl border border-[#e8e2d5] bg-white p-6 shadow-[0_20px_60px_rgba(23,42,35,0.06)] sm:p-9">
          {sellerProfile ? (
            <div>
              <p className="text-xs font-bold tracking-[0.2em] text-[#a18450]">
                SELLER APPLICATION STATUS
              </p>
              <h2 className="mt-3 font-serif text-2xl text-[#174d3d]">
                {sellerProfile.display_name}
              </h2>
              <p className="mt-4 inline-flex rounded-full bg-[#f6f4ee] px-4 py-2 text-sm font-semibold capitalize text-[#174d3d]">
                {sellerProfile.status.replaceAll("_", " ")}
              </p>
              <p className="mt-5 text-sm leading-7 text-[#65736c]">
                {sellerProfile.status === "approved"
                  ? "Your seller profile has been approved. Seller features are subject to the marketplace's remaining requirements, including payment profile verification."
                  : sellerProfile.status === "rejected"
                    ? "Your application was not approved. Please review the administrator's feedback or contact marketplace support."
                    : sellerProfile.status === "suspended"
                      ? "Your seller profile is currently suspended. Please contact marketplace support."
                      : "Your application is recorded. You can continue buying software and managing your purchases while the marketplace team reviews your seller profile."}
              </p>
              {sellerProfile.rejection_reason && (
                <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                  <strong>Administrator feedback:</strong>{" "}
                  {sellerProfile.rejection_reason}
                </div>
              )}
              <Link
                href="/"
                className="mt-7 inline-flex rounded-lg bg-[#174d3d] px-5 py-3 text-sm font-semibold text-white hover:bg-[#103f32]"
              >
                Return to Marketplace
              </Link>
            </div>
          ) : (
            <>
              <h2 className="mb-2 font-serif text-2xl text-[#174d3d]">
                Seller Application
              </h2>
              <p className="mb-8 text-sm leading-6 text-[#718078]">
                Signed in as {user.email ?? "your NUSA-DHIPA account"}.
                Your buyer access remains available throughout the review.
              </p>
              <SellerOnboardingForm email={user.email ?? ""} />
            </>
          )}
        </section>

        <p className="mt-6 text-center text-xs leading-6 text-[#8b958e]">
          One account. Multiple opportunities.
          <br />
          NUSA-DHIPA Software Marketplace
        </p>
      </div>
    </main>
  );
}
