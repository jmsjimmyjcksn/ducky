import assert from 'node:assert/strict';
import { test } from 'node:test';

import { featherAwards } from '../game/rules.ts';
import { MONTHLY_PACKAGE_ID, MONTHLY_PRODUCT_ID, PACK_PACKAGE_ID, PACK_PRODUCT_ID, PLUS_ENTITLEMENT } from './config.ts';
import { purchaseMessages } from './messages.ts';
import { pickMonthlyPackage, pickOffering, pickPackPackage } from './offerings.ts';
import { createRevenueCatStore, planFromCustomerInfo } from './revenuecat.ts';
import type { CustomerInfoLike, OfferingsLike, PackageLike, PurchasesClient } from './types.ts';

const monthlyPackage: PackageLike = {
  identifier: MONTHLY_PACKAGE_ID,
  packageType: 'MONTHLY',
  product: { identifier: MONTHLY_PRODUCT_ID, productCategory: 'SUBSCRIPTION' },
};

const packPackage: PackageLike = {
  identifier: PACK_PACKAGE_ID,
  packageType: 'CUSTOM',
  product: { identifier: PACK_PRODUCT_ID, productCategory: 'NON_SUBSCRIPTION' },
};

function customer(plus: boolean): CustomerInfoLike {
  return {
    entitlements: {
      active: plus ? { [PLUS_ENTITLEMENT]: { identifier: PLUS_ENTITLEMENT } } : {},
    },
  };
}

function offerings(packages: PackageLike[]): OfferingsLike {
  const offering = {
    identifier: 'default',
    monthly: packages.find((item) => item.packageType === 'MONTHLY') ?? null,
    availablePackages: packages,
  };
  return { all: { default: offering }, current: offering };
}

function fakeClient(options: {
  packages?: PackageLike[];
  plusAfterPurchase?: boolean;
  plusOnRestore?: boolean;
  failOfferings?: boolean;
  cancelPurchase?: boolean;
}): PurchasesClient & { configuredKey: string | null } {
  const state = { configuredKey: null as string | null, plus: false };
  return {
    get configuredKey() {
      return state.configuredKey;
    },
    configure({ apiKey }) {
      state.configuredKey = apiKey;
    },
    async getOfferings() {
      if (options.failOfferings) {
        throw new Error('network');
      }
      return offerings(options.packages ?? [monthlyPackage, packPackage]);
    },
    async purchasePackage(aPackage) {
      if (options.cancelPurchase) {
        throw { userCancelled: true, code: '1' };
      }
      if (aPackage.identifier === monthlyPackage.identifier) {
        state.plus = options.plusAfterPurchase ?? true;
      }
      return { customerInfo: customer(state.plus) };
    },
    async restorePurchases() {
      state.plus = options.plusOnRestore ?? false;
      return customer(state.plus);
    },
    async getCustomerInfo() {
      return customer(state.plus || Boolean(options.plusOnRestore));
    },
  };
}

test('offering default exposes MTM_SUB and the DUCKTIN_SPOTS_5 pack', () => {
  const offering = pickOffering(offerings([monthlyPackage, packPackage]));
  assert.ok(offering);
  assert.equal(pickMonthlyPackage(offering!)?.identifier, MONTHLY_PACKAGE_ID);
  assert.equal(pickMonthlyPackage(offering!)?.product?.identifier, MONTHLY_PRODUCT_ID);
  assert.equal(pickPackPackage(offering!)?.identifier, PACK_PACKAGE_ID);
  assert.equal(pickPackPackage(offering!)?.product?.identifier, PACK_PRODUCT_ID);
});

test('monthly and pack packages can be found by App Store product id alone', () => {
  const monthlyOnly: PackageLike = {
    identifier: 'custom_monthly',
    packageType: 'CUSTOM',
    product: { identifier: MONTHLY_PRODUCT_ID, productCategory: 'SUBSCRIPTION' },
  };
  const packOnly: PackageLike = {
    identifier: 'custom_spots',
    packageType: 'CUSTOM',
    product: { identifier: PACK_PRODUCT_ID, productCategory: 'NON_SUBSCRIPTION' },
  };
  const offering = pickOffering(offerings([monthlyOnly, packOnly]));
  assert.ok(offering);
  assert.equal(pickMonthlyPackage(offering!)?.product?.identifier, MONTHLY_PRODUCT_ID);
  assert.equal(pickPackPackage(offering!)?.product?.identifier, PACK_PRODUCT_ID);
});

test('RevenueCat adapter purchases monthly, the pack, and restores plus', async () => {
  const client = fakeClient({ plusOnRestore: true });
  client.configure({ apiKey: 'appl_test' });
  assert.equal(client.configuredKey, 'appl_test');
  const store = createRevenueCatStore(client);

  const monthly = await store.purchaseMonthly();
  assert.equal(monthly.ok, true);
  if (monthly.ok) {
    assert.equal(monthly.plan, 'monthly');
    assert.equal(monthly.message, purchaseMessages.storeMonthly);
  }

  const pack = await store.purchasePack();
  assert.equal(pack.ok, true);
  if (pack.ok) {
    assert.equal(pack.packGranted, featherAwards.packSlots);
  }

  const restored = await store.restore();
  assert.equal(restored.ok, true);
  if (restored.ok) {
    assert.equal(restored.plan, 'monthly');
  }

  const synced = await store.sync();
  assert.equal(synced?.plan, 'monthly');
});

test('missing offering products return a friendly error and do not throw', async () => {
  const store = createRevenueCatStore(fakeClient({ packages: [] }));
  const monthly = await store.purchaseMonthly();
  assert.equal(monthly.ok, false);
  if (!monthly.ok) {
    assert.equal(monthly.reason, 'missing-products');
    assert.equal(monthly.message, purchaseMessages.missingProducts);
  }
  const pack = await store.purchasePack();
  assert.equal(pack.ok, false);
  if (!pack.ok) {
    assert.equal(pack.reason, 'missing-products');
  }
});

test('a cancelled purchase stays friendly', async () => {
  const store = createRevenueCatStore(fakeClient({ cancelPurchase: true }));
  const monthly = await store.purchaseMonthly();
  assert.equal(monthly.ok, false);
  if (!monthly.ok) {
    assert.equal(monthly.reason, 'cancelled');
  }
});

test('plus entitlement maps to monthly and a lapse maps to free', () => {
  assert.equal(planFromCustomerInfo(customer(true)), 'monthly');
  assert.equal(planFromCustomerInfo(customer(false)), 'free');
});

test('offering fetch failure stays a friendly error', async () => {
  const store = createRevenueCatStore(fakeClient({ failOfferings: true }));
  const monthly = await store.purchaseMonthly();
  assert.equal(monthly.ok, false);
  if (!monthly.ok) {
    assert.equal(monthly.reason, 'error');
    assert.equal(monthly.message, purchaseMessages.failed);
  }
});
