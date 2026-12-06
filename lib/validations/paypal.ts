import { z } from "zod";

const paypalMeUrlPattern =
  /^https:\/\/(?:www\.)?paypal\.com\/paypalme\/[A-Za-z0-9._-]+\/?$|^https:\/\/paypal\.me\/[A-Za-z0-9._-]+\/?$/i;

export const paypalMeUrlSchema = z
  .string()
  .trim()
  .url()
  .max(300)
  .regex(
    paypalMeUrlPattern,
    "Enter a valid HTTPS PayPal.Me profile URL.",
  )
  .transform((value) => value.replace(/\/+$/, ""));

export const paypalMeProfileSchema = z.object({
  paypalMeUrl: paypalMeUrlSchema,
});

export type PayPalMeProfileInput = z.infer<
  typeof paypalMeProfileSchema
>;

export type PayPalMeStatus =
  | "not_provided"
  | "pending"
  | "verified"
  | "rejected";
