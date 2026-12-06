"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { sellerOnboardingSchema } from "@/lib/validations/auth";

export interface SellerOnboardingActionState {
  success: boolean;
  message: string;
}

export async function submitSellerOnboarding(
  _previousState: SellerOnboardingActionState,
  formData: FormData,
): Promise<SellerOnboardingActionState> {
  const optionalText = (field: string) => {
    const value = formData.get(field);
    return typeof value === "string" && value.trim()
      ? value.trim()
      : undefined;
  };

  const parsed = sellerOnboardingSchema.safeParse({
    sellerType: formData.get("sellerType"),
    displayName: formData.get("displayName"),
    countryCode: String(formData.get("countryCode") ?? "").toUpperCase(),
    businessName: optionalText("businessName"),
    businessRegistrationNumber: optionalText("businessRegistrationNumber"),
    contactEmail: formData.get("contactEmail"),
  });

  if (!parsed.success) {
    return {
      success: false,
      message:
        parsed.error.issues[0]?.message ??
        "Please check your seller application details.",
    };
  }

  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return {
        success: false,
        message: "Your session has expired. Please sign in again.",
      };
    }

    const { data: existingProfile, error: lookupError } = await supabase
      .from("seller_profiles")
      .select("id, status")
      .eq("user_id", user.id)
      .maybeSingle();

    if (lookupError) {
      console.error("Seller profile lookup failed:", lookupError.code);
      return {
        success: false,
        message: "Unable to check your existing seller application.",
      };
    }

    if (existingProfile) {
      return {
        success: false,
        message: `You already have a seller profile with status: ${existingProfile.status}.`,
      };
    }

    const baseSlug =
      parsed.data.displayName
        .toLowerCase()
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 60) || "vendor";

    const slug = `${baseSlug}-${user.id.replace(/-/g, "").slice(0, 8)}`;

    const { error: insertError } = await supabase
      .from("seller_profiles")
      .insert({
        user_id: user.id,
        seller_type: parsed.data.sellerType,
        display_name: parsed.data.displayName,
        slug,
        country_code: parsed.data.countryCode,
        business_name:
          parsed.data.sellerType === "business"
            ? parsed.data.businessName || null
            : null,
        business_registration_number:
          parsed.data.businessRegistrationNumber || null,
        contact_email: parsed.data.contactEmail,
        status: "pending",
        reviewed_by: null,
        reviewed_at: null,
      });

    if (insertError) {
      console.error("Seller application insert failed:", insertError.code);

      return {
        success: false,
        message:
          insertError.code === "23505"
            ? "A seller profile already exists for this account."
            : "Unable to submit your application. Please try again.",
      };
    }

    revalidatePath("/vendor/onboarding");
    revalidatePath("/");

    return {
      success: true,
      message:
        "Your seller application has been submitted successfully. Your status is Pending. You can continue using your account to purchase software while the application is reviewed.",
    };
  } catch {
    return {
      success: false,
      message: "An unexpected error occurred. Please try again.",
    };
  }
}
