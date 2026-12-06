import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PayPalMeForm } from "@/components/account/paypal-me-form";
import type { PayPalMeStatus } from "@/types/paypal";

export const instant = false;

export const metadata = {
  title: "Payment Profile | NUSA-DHIPA",
  description: "Manage your NUSA-DHIPA PayPal.Me account link.",
};

export default async function PaymentProfilePage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: profiles, error } = await supabase.rpc(
    "get_my_paypal_me_profile",
  );

  const profile = Array.isArray(profiles) ? profiles[0] : null;

  if (error) {
    throw new Error(
      "Unable to load payment profile. Check whether the PayPal.Me migration has been deployed.",
    );
  }

  if (!profile) {
    throw new Error("Marketplace account profile was not found.");
  }

  const status = profile.paypal_me_status as PayPalMeStatus;

  return (
    <main className="min-h-screen bg-[#FAFAF7] px-5 py-12 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-4xl">
        <div className="border-b border-[#E5E4DA] pb-8">
          <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#A18450]">
            Account settings
          </p>

          <h1 className="mt-3 font-serif text-3xl text-[#174D3D] sm:text-4xl">
            Payment Profile
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#69736C]">
            Manage the PayPal.Me identity associated with your NUSA-DHIPA
            account. One account, one payment profile, whether you buy,
            sell, or do both.
          </p>
        </div>

        <section className="mt-9">
          <div className="mb-6">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#A18450]">
              Account holder
            </p>
            <h2 className="mt-2 text-lg font-semibold text-[#193B30]">
              {profile.full_name || "Marketplace member"}
            </h2>
            <p className="mt-1 text-sm text-[#69736C]">{user.email}</p>
          </div>

          <PayPalMeForm
            initialUrl={profile.paypal_me_url ?? ""}
            status={status}
            rejectionReason={profile.paypal_me_rejection_reason}
          />
        </section>
      </div>
    </main>
  );
}
