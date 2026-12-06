"use client";

import { useActionState } from "react";
import {
  savePayPalMeProfile,
  type PayPalMeActionState,
} from "@/lib/actions/paypal";
import type { PayPalMeStatus } from "@/types/paypal";

interface PayPalMeFormProps {
  initialUrl: string;
  status: PayPalMeStatus;
  rejectionReason: string | null;
}

const initialState: PayPalMeActionState = {
  success: false,
  message: "",
};

const statusLabels: Record<PayPalMeStatus, string> = {
  not_provided: "Not provided",
  pending: "Pending verification",
  verified: "Verified",
  rejected: "Verification rejected",
};

export function PayPalMeForm({
  initialUrl,
  status,
  rejectionReason,
}: PayPalMeFormProps) {
  const [state, action, pending] = useActionState(
    savePayPalMeProfile,
    initialState,
  );

  const statusStyle: Record<PayPalMeStatus, string> = {
    not_provided: "border-[#D9DED5] bg-[#F7F8F5] text-[#59665F]",
    pending: "border-[#D8C49A] bg-[#F4F0E6] text-[#765F37]",
    verified: "border-[#A8C9B4] bg-[#EDF6EF] text-[#23613D]",
    rejected: "border-[#E5B8B2] bg-[#FBF0EF] text-[#963D35]",
  };

  return (
    <form action={action} className="space-y-7">
      <div className="border border-[#E5E4DA] bg-white p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label
            htmlFor="paypalMeUrl"
            className="text-xs font-bold uppercase tracking-[0.16em] text-[#174D3D]"
          >
            Your PayPal.Me link
          </label>

          <span
            className={`border px-3 py-2 text-[10px] font-bold uppercase tracking-wide ${statusStyle[status]}`}
          >
            {statusLabels[status]}
          </span>
        </div>

        <p className="mt-3 text-sm leading-6 text-[#69736C]">
          Add the PayPal.Me link associated with your own PayPal account.
          The same account link is used across your buyer and seller
          activities.
        </p>

        <input
          id="paypalMeUrl"
          name="paypalMeUrl"
          type="url"
          required
          maxLength={300}
          defaultValue={initialUrl}
          placeholder="https://www.paypal.com/paypalme/YourUsername"
          className="mt-5 w-full border border-[#D9DED5] bg-[#FAFAF7] px-4 py-4 text-sm text-[#193B30] outline-none transition focus:border-[#A18450] focus:ring-2 focus:ring-[#D8C49A]/30"
        />

        <p className="mt-3 text-xs leading-5 text-[#7B837D]">
          Use the HTTPS PayPal.Me profile URL. Do not enter your PayPal
          password, email password, or API credentials here.
        </p>

        {status === "rejected" && rejectionReason && (
          <div className="mt-5 border border-[#E5B8B2] bg-[#FBF0EF] p-4 text-sm text-[#963D35]">
            <strong>Review feedback</strong>
            <p className="mt-1">{rejectionReason}</p>
          </div>
        )}

        {state.message && (
          <div
            role="status"
            aria-live="polite"
            className={`mt-5 border p-4 text-sm leading-6 ${
              state.success
                ? "border-[#A8C9B4] bg-[#EDF6EF] text-[#23613D]"
                : "border-[#E5B8B2] bg-[#FBF0EF] text-[#963D35]"
            }`}
          >
            {state.message}
          </div>
        )}

        <button
          type="submit"
          disabled={pending}
          className="mt-6 w-full bg-[#174D3D] px-6 py-4 text-xs font-bold uppercase tracking-[0.15em] text-white transition hover:bg-[#103F32] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {pending ? "Saving..." : "Save PayPal.Me link"}
        </button>
      </div>

      <div className="border border-[#D8C49A] bg-[#F4F0E6] p-5">
        <h3 className="text-xs font-bold uppercase tracking-[0.15em] text-[#765F37]">
          Verification and marketplace visibility
        </h3>
        <p className="mt-3 text-sm leading-6 text-[#665C4A]">
          Saving your link does not automatically verify ownership.
          Marketplace administration must review it. Once verified,
          your link can appear on your published software listings.
          Changing the link requires verification again.
        </p>
      </div>
    </form>
  );
}
