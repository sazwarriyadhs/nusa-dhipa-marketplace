"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { paypalMeProfileSchema } from "@/lib/validations/paypal";

export interface PayPalMeActionState {
  success: boolean;
  message: string;
}

export async function savePayPalMeProfile(
  _previousState: PayPalMeActionState,
  formData: FormData,
): Promise<PayPalMeActionState> {
  const parsed = paypalMeProfileSchema.safeParse({
    paypalMeUrl: formData.get("paypalMeUrl"),
  });

  if (!parsed.success) {
    return {
      success: false,
      message:
        parsed.error.issues[0]?.message ??
        "Please enter a valid PayPal.Me URL.",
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
        message: "Please sign in again to update your payment profile.",
      };
    }

    const { error } = await supabase.rpc("set_my_paypal_me_url", {
      p_paypal_me_url: parsed.data.paypalMeUrl,
    });

    if (error) {
      console.error("PayPal.Me profile update failed:", error.code);

      return {
        success: false,
        message:
          "Unable to save your PayPal.Me profile. Please ensure the marketplace migration has been deployed.",
      };
    }

    revalidatePath("/account/payment-profile");

    return {
      success: true,
      message:
        "PayPal.Me link saved. Its status is pending verification. Your link will be displayed on published software after approval.",
    };
  } catch {
    return {
      success: false,
      message: "An unexpected error occurred. Please try again.",
    };
  }
}
