export type SellerType = "individual" | "business";

export type SellerStatus =
  | "not_registered"
  | "pending"
  | "under_review"
  | "approved"
  | "rejected"
  | "suspended";

export type PlatformRole =
  | "customer"
  | "marketplace_admin"
  | "super_admin";

export interface MarketplaceAccount {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;

  // Buying is available to every registered account.
  canBuy: true;

  // Selling requires an approved seller profile.
  canSell: boolean;
  sellerStatus: SellerStatus;

  platformRole: PlatformRole;
}

export interface SellerOnboarding {
  sellerType: SellerType;
  displayName: string;
  countryCode: string;
  businessName?: string;
  businessRegistrationNumber?: string;
  contactEmail: string;
}
