import type { Plan } from '../data/types';
import { featherAwards } from '../game/rules';
import { purchaseMessages } from './messages';
import type { EntitlementSnapshot, EntitlementStore, PurchaseResult } from './types';

/**
 * Local stand-in used on web, Expo Go, and whenever the RevenueCat key is unset.
 * Grants stay on this phone. No store is contacted.
 */
export function createMockStore(initialPlan: Plan = 'free'): EntitlementStore {
  let plan: Plan = initialPlan;
  return {
    mode: 'mock',
    async purchaseMonthly(): Promise<PurchaseResult> {
      plan = 'monthly';
      return {
        ok: true,
        mode: 'mock',
        action: 'monthly',
        plan,
        packGranted: 0,
        message: purchaseMessages.mockMonthly,
      };
    },
    async purchasePack(): Promise<PurchaseResult> {
      return {
        ok: true,
        mode: 'mock',
        action: 'pack',
        plan,
        packGranted: featherAwards.packSlots,
        message: purchaseMessages.mockPack,
      };
    },
    async restore(): Promise<PurchaseResult> {
      return {
        ok: true,
        mode: 'mock',
        action: 'restore',
        plan,
        packGranted: 0,
        message: purchaseMessages.mockRestore,
      };
    },
    async sync(): Promise<EntitlementSnapshot | null> {
      return { plan };
    },
  };
}
