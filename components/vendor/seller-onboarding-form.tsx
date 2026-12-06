"use client";

import Link from "next/link";

import { useActionState, useState } from "react";
import { submitSellerOnboarding, type SellerOnboardingActionState } from "@/lib/actions/seller";

const initialState: SellerOnboardingActionState = {
  success: false,
  message: "",
};

export default function SellerOnboardingForm({
  email,
}: {
  email: string;
}) {
  const [state, formAction, pending] = useActionState(
    submitSellerOnboarding,
    initialState,
  );
  const [sellerType, setSellerType] = useState<"individual" | "business">(
    "individual",
  );

  if (state.success) {
    return (
      <div
        role="status"
        className="rounded-xl border border-emerald-200 bg-emerald-50 p-6"
      >
        <p className="text-lg font-bold text-[#174d3d]">
          Application submitted
        </p>
        <p className="mt-2 text-sm leading-6 text-[#52665b]">{state.message}</p>
        <Link
          href="/"
          className="mt-5 inline-flex rounded-lg bg-[#174d3d] px-5 py-3 text-sm font-semibold text-white hover:bg-[#103f32]"
        >
          Return to Marketplace
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-6">
      <div>
        <p className="mb-3 text-sm font-semibold text-[#263b32]">
          Seller Account Type
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className={`cursor-pointer rounded-xl border p-4 transition ${
            sellerType === "individual"
              ? "border-[#174d3d] bg-[#174d3d]/5"
              : "border-[#dedfd8] hover:border-[#a18450]"
          }`}>
            <input
              type="radio"
              name="sellerType"
              value="individual"
              checked={sellerType === "individual"}
              onChange={() => setSellerType("individual")}
              className="mr-2 accent-[#174d3d]"
            />
            <span className="font-semibold text-[#174d3d]">Individual</span>
            <span className="mt-1 block pl-6 text-xs text-[#718078]">
              Sell as an individual creator or professional
            </span>
          </label>

          <label className={`cursor-pointer rounded-xl border p-4 transition ${
            sellerType === "business"
              ? "border-[#174d3d] bg-[#174d3d]/5"
              : "border-[#dedfd8] hover:border-[#a18450]"
          }`}>
            <input
              type="radio"
              name="sellerType"
              value="business"
              checked={sellerType === "business"}
              onChange={() => setSellerType("business")}
              className="mr-2 accent-[#174d3d]"
            />
            <span className="font-semibold text-[#174d3d]">Business</span>
            <span className="mt-1 block pl-6 text-xs text-[#718078]">
              Sell on behalf of a registered business
            </span>
          </label>
        </div>
      </div>

      <div>
        <label htmlFor="displayName" className="mb-2 block text-sm font-semibold text-[#263b32]">
          Store / Display Name
        </label>
        <input
          id="displayName"
          name="displayName"
          required
          minLength={2}
          maxLength={120}
          placeholder="Your public seller name"
          className="w-full rounded-lg border border-[#dedfd8] bg-white px-4 py-3 text-sm outline-none focus:border-[#174d3d] focus:ring-2 focus:ring-[#174d3d]/10"
        />
      </div>

      {sellerType === "business" && (
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="businessName" className="mb-2 block text-sm font-semibold text-[#263b32]">
              Legal Business Name
            </label>
            <input
              id="businessName"
              name="businessName"
              required
              maxLength={180}
              placeholder="Registered company name"
              className="w-full rounded-lg border border-[#dedfd8] bg-white px-4 py-3 text-sm outline-none focus:border-[#174d3d]"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="businessRegistrationNumber" className="mb-2 block text-sm font-semibold text-[#263b32]">
              Business Registration Number
            </label>
            <input
              id="businessRegistrationNumber"
              name="businessRegistrationNumber"
              maxLength={100}
              placeholder="Registration number (if applicable)"
              className="w-full rounded-lg border border-[#dedfd8] bg-white px-4 py-3 text-sm outline-none focus:border-[#174d3d]"
            />
          </div>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="countryCode" className="mb-2 block text-sm font-semibold text-[#263b32]">
            Country Code
          </label>
          <input
            id="countryCode"
            name="countryCode"
            required
            minLength={2}
            maxLength={2}
            defaultValue="ID"
            placeholder="ID"
            className="w-full rounded-lg border border-[#dedfd8] bg-white px-4 py-3 text-sm uppercase outline-none focus:border-[#174d3d]"
          />
          <p className="mt-1 text-xs text-[#8b958e]">ISO 3166-1 alpha-2</p>
        </div>

        <div>
          <label htmlFor="contactEmail" className="mb-2 block text-sm font-semibold text-[#263b32]">
            Business / Contact Email
          </label>
          <input
            id="contactEmail"
            name="contactEmail"
            type="email"
            required
            maxLength={255}
            defaultValue={email}
            className="w-full rounded-lg border border-[#dedfd8] bg-white px-4 py-3 text-sm outline-none focus:border-[#174d3d]"
          />
        </div>
      </div>

      {state.message && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {state.message}
        </div>
      )}

      <div className="rounded-lg bg-[#f6f4ee] p-4 text-sm leading-6 text-[#65736c]">
        Submitting this form creates a seller application with Pending status.
        Selling features remain locked until your seller profile is reviewed
        and approved by NUSA-DHIPA administrators. You can still buy software
        and manage your purchases while waiting.
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-[#174d3d] px-5 py-4 text-sm font-bold tracking-wide text-white transition hover:bg-[#103f32] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "SUBMITTING APPLICATION..." : "SUBMIT SELLER APPLICATION"}
      </button>
    </form>
  );
}
