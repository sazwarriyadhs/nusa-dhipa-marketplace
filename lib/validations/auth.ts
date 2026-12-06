import { z } from "zod";

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2).max(120),
    email: z.email().max(255),
    accountIntent: z.enum(["buyer", "seller", "both"]),
    password: z.string().min(10).max(128),
    confirmPassword: z.string(),
    acceptTerms: z.literal(true),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.email().max(255),
  password: z.string().min(1).max(128),
});

export const sellerOnboardingSchema = z.object({
  sellerType: z.enum(["individual", "business"]),
  displayName: z.string().trim().min(2).max(120),
  countryCode: z.string().length(2),
  businessName: z.string().trim().max(180).optional(),
  businessRegistrationNumber: z.string().trim().max(100).optional(),
  contactEmail: z.email().max(255),
}).superRefine((data, context) => {
  if (data.sellerType === "business" && !data.businessName) {
    context.addIssue({
      code: "custom",
      path: ["businessName"],
      message: "Business name is required for business sellers.",
    });
  }
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type SellerOnboardingInput = z.infer<typeof sellerOnboardingSchema>;
