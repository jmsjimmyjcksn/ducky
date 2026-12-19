import Constants from 'expo-constants';
import { Platform } from 'react-native';

import { readRevenueCatIosKey } from '@/purchases/config';
import { createMockStore } from '@/purchases/mock';
import { createRevenueCatStore } from '@/purchases/revenuecat';
import { shouldUseMockStore } from '@/purchases/select';
import type { EntitlementStore, PurchasesClient } from '@/purchases/types';

export type { EntitlementStore, PurchaseResult } from '@/purchases/types';

function isExpoGo(): boolean {
  // Development builds also report storeClient. Only Expo Go sets appOwnership.
  return Constants.appOwnership === 'expo';
}

async function loadPurchases(): Promise<PurchasesClient | null> {
  try {
    const loaded = await import('react-native-purchases');
    const purchases = loaded.default;
    if (!purchases || typeof purchases.configure !== 'function') {
      return null;
    }
    return purchases as unknown as PurchasesClient;
  } catch {
    return null;
  }
}

/**
 * Native store selection. Expo Go, a missing native module, or an unset key
 * stay on the mock so existing flows keep working.
 */
export async function createEntitlementStore(): Promise<EntitlementStore> {
  const apiKey = readRevenueCatIosKey();
  const expoGo = isExpoGo();
  const purchases = expoGo || !apiKey || Platform.OS === 'web' ? null : await loadPurchases();
  if (
    shouldUseMockStore({
      platform: Platform.OS,
      apiKey,
      expoGo,
      nativeAvailable: purchases !== null,
    }) ||
    !purchases
  ) {
    return createMockStore();
  }
  try {
    purchases.configure({ apiKey });
    return createRevenueCatStore(purchases);
  } catch {
    return createMockStore();
  }
}
