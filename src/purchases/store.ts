import { createMockStore } from '@/purchases/mock';
import type { EntitlementStore } from '@/purchases/types';

export type { EntitlementStore, PurchaseResult } from '@/purchases/types';

/** Web and any non-native bundle keep the mocked store. */
export async function createEntitlementStore(): Promise<EntitlementStore> {
  return createMockStore();
}
