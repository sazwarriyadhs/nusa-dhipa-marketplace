export type PayPalMeStatus =
  | "not_provided"
  | "pending"
  | "verified"
  | "rejected";

export interface PayPalMeProfile {
  paypalMeUrl: string | null;
  paypalMeStatus: PayPalMeStatus;
  paypalMeVerifiedAt: string | null;
  paypalMeVerifiedBy: string | null;
  paypalMeRejectionReason: string | null;
}

export interface PublishedProductSellerPayment {
  productId: string;
  productSlug: string;
  sellerId: string;
  sellerDisplayName: string;
  paypalMeUrl: string;
}
