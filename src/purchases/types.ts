import type { Plan } from '../data/types';

export type StoreMode = 'mock' | 'revenuecat';

export type PurchaseAction = 'monthly' | 'pack' | 'restore' | 'sync';

export type PurchaseFailReason = 'cancelled' | 'missing-products' | 'unavailable' | 'error';

export type PurchaseOk = {
  ok: true;
  mode: StoreMode;
  action: PurchaseAction;
  plan: Plan;
  packGranted: number;
  message: string;
};

export type PurchaseFail = {
  ok: false;
  mode: StoreMode;
  reason: PurchaseFailReason;
  message: string;
};

export type PurchaseResult = PurchaseOk | PurchaseFail;

export type EntitlementSnapshot = {
  plan: Plan;
};

/**
 * Storefront used by the local repository. Mock and RevenueCat both implement this.
 * Screens keep calling repository methods; they do not talk to the store SDK.
 */
export type EntitlementStore = {
  mode: StoreMode;
  purchaseMonthly(): Promise<PurchaseResult>;
  purchasePack(): Promise<PurchaseResult>;
  restore(): Promise<PurchaseResult>;
  /** Null means the store could not be reached. Keep the local plan. */
  sync(): Promise<EntitlementSnapshot | null>;
};

export type PackageLike = {
  identifier: string;
  packageType: string;
  product?: {
    identifier?: string;
    productCategory?: string | null;
  };
};

export type OfferingLike = {
  identifier: string;
  monthly?: PackageLike | null;
  availablePackages: PackageLike[];
};

export type OfferingsLike = {
  all: Record<string, OfferingLike>;
  current: OfferingLike | null;
};

export type CustomerInfoLike = {
  entitlements: {
    active: Record<string, unknown>;
  };
};

export type PurchasesClient = {
  configure(options: { apiKey: string }): void;
  getOfferings(): Promise<OfferingsLike>;
  purchasePackage(aPackage: PackageLike): Promise<{ customerInfo: CustomerInfoLike }>;
  restorePurchases(): Promise<CustomerInfoLike>;
  getCustomerInfo(): Promise<CustomerInfoLike>;
};
