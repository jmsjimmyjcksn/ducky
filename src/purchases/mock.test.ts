import assert from 'node:assert/strict';
import { test } from 'node:test';

import { featherAwards } from '../game/rules.ts';
import { createMockStore } from './mock.ts';
import { shouldUseMockStore } from './select.ts';

test('mock store grants monthly and a pack without contacting a store', async () => {
  const store = createMockStore();
  assert.equal(store.mode, 'mock');

  const monthly = await store.purchaseMonthly();
  assert.equal(monthly.ok, true);
  if (monthly.ok) {
    assert.equal(monthly.plan, 'monthly');
    assert.match(monthly.message, /No payment was taken/);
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
    assert.match(restored.message, /No store was contacted/);
  }
});

test('web, Expo Go, a missing native module, or an unset key stay on the mock', () => {
  assert.equal(shouldUseMockStore({ platform: 'web', apiKey: 'appl_test', expoGo: false, nativeAvailable: true }), true);
  assert.equal(shouldUseMockStore({ platform: 'ios', apiKey: '', expoGo: false, nativeAvailable: true }), true);
  assert.equal(shouldUseMockStore({ platform: 'ios', apiKey: 'appl_test', expoGo: true, nativeAvailable: true }), true);
  assert.equal(shouldUseMockStore({ platform: 'ios', apiKey: 'appl_test', expoGo: false, nativeAvailable: false }), true);
  assert.equal(shouldUseMockStore({ platform: 'ios', apiKey: 'appl_test', expoGo: false, nativeAvailable: true }), false);
});
