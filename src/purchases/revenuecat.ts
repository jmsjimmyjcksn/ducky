import type { Plan } from '../data/types';
import { featherAwards } from '../game/rules';
import { PLUS_ENTITLEMENT } from './config';
import { purchaseMessages } from './messages';
import { pickMonthlyPackage, pickOffering, pickPackPackage } from './offerings';
import type {
  CustomerInfoLike,
  EntitlementSnapshot,
  EntitlementStore,
  PackageLike,
  PurchaseFail,
  PurchaseResult,
  PurchasesClient,
} from './types';

export function planFromCustomerInfo(info: CustomerInfoLike | null | undefined): Plan {
  const active = info?.entitlements?.active;
  if (active && Object.prototype.hasOwnProperty.call(active, PLUS_ENTITLEMENT) && active[PLUS_ENTITLEMENT]) {
    return 'monthly';
  }
  return 'free';
}

export function isPurchaseCancelled(error: unknown): boolean {
  if (!error || typeof error !== 'object') {
    return false;
  }
  const record = error as { userCancelled?: unknown; code?: unknown };
  return record.userCancelled === true || record.code === '1' || record.code === 1;
}

function fail(reason: PurchaseFail['reason'], message: string): PurchaseFail {
  return { ok: false, mode: 'revenuecat', reason, message };
}

function ok(action: 'monthly' | 'pack' | 'restore', plan: Plan, packGranted: number, message: string): PurchaseResult {
  return { ok: true, mode: 'revenuecat', action, plan, packGranted, message };
}

async function loadOffering(client: PurchasesClient) {
  const offerings = await client.getOfferings();
  return pickOffering(offerings);
}

/**
 * RevenueCat adapter. The Purchases client is injected so tests can mock the SDK
 * without loading the native module.
 */
export function createRevenueCatStore(client: PurchasesClient): EntitlementStore {
  return {
    mode: 'revenuecat',
    async purchaseMonthly(): Promise<PurchaseResult> {
      try {
        const offering = await loadOffering(client);
        const monthly = offering ? pickMonthlyPackage(offering) : null;
        if (!offering || !monthly) {
          return fail('missing-products', purchaseMessages.missingProducts);
        }
        const purchased = await client.purchasePackage(monthly);
        const plan = planFromCustomerInfo(purchased.customerInfo);
        if (plan !== 'monthly') {
          return fail('error', purchaseMessages.failed);
        }
        return ok('monthly', plan, 0, purchaseMessages.storeMonthly);
      } catch (error) {
        if (isPurchaseCancelled(error)) {
          return fail('cancelled', purchaseMessages.cancelled);
        }
        return fail('error', purchaseMessages.failed);
      }
    },
    async purchasePack(): Promise<PurchaseResult> {
      try {
        const offering = await loadOffering(client);
        const pack = offering ? pickPackPackage(offering) : null;
        if (!offering || !pack) {
          return fail('missing-products', purchaseMessages.missingProducts);
        }
        const purchased = await client.purchasePackage(pack as PackageLike);
        return ok('pack', planFromCustomerInfo(purchased.customerInfo), featherAwards.packSlots, purchaseMessages.storePack);
      } catch (error) {
        if (isPurchaseCancelled(error)) {
          return fail('cancelled', purchaseMessages.cancelled);
        }
        return fail('error', purchaseMessages.failed);
      }
    },
    async restore(): Promise<PurchaseResult> {
      try {
        const info = await client.restorePurchases();
        const plan = planFromCustomerInfo(info);
        return ok(
          'restore',
          plan,
          0,
          plan === 'monthly' ? purchaseMessages.storeRestore : purchaseMessages.storeRestoreFree,
        );
      } catch {
        return fail('error', purchaseMessages.failed);
      }
    },
    async sync(): Promise<EntitlementSnapshot | null> {
      try {
        const info = await client.getCustomerInfo();
        return { plan: planFromCustomerInfo(info) };
      } catch {
        return null;
      }
    },
  };
}
