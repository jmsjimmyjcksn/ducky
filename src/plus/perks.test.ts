import assert from 'node:assert/strict';
import { test } from 'node:test';

import { REWARDS } from '../rewards/catalog.ts';
import { mergeUnlocked, newlyUnlocked, starterUnlocked } from '../rewards/unlock.ts';
import {
  applyStreakWithShields,
  canUnlockReward,
  keepOwnedOnLapse,
  monthlyPlusDrop,
  plusFeatherAward,
  refillPlusShields,
} from './perks.ts';

test('Plus doubles quest and debrief Feathers while Free stays at the base award', () => {
  assert.equal(plusFeatherAward(20, false), 20);
  assert.equal(plusFeatherAward(20, true), 40);
  assert.equal(plusFeatherAward(50, false), 50);
  assert.equal(plusFeatherAward(50, true), 100);
});

test('Plus Streak Shields refill each calendar month and cover a missed day', () => {
  assert.deepEqual(refillPlusShields(0, null, '2026-12-20', true), {
    shields: 2,
    month: '2026-12',
    refilled: true,
  });
  assert.deepEqual(refillPlusShields(1, '2026-12', '2026-12-21', true), {
    shields: 1,
    month: '2026-12',
    refilled: false,
  });
  assert.deepEqual(refillPlusShields(0, '2026-12', '2027-01-01', true), {
    shields: 2,
    month: '2027-01',
    refilled: true,
  });
  assert.deepEqual(refillPlusShields(1, '2026-12', '2027-01-01', false), {
    shields: 1,
    month: '2026-12',
    refilled: false,
  });
  const saved = applyStreakWithShields({ count: 4, freezes: 0, lastDay: '2026-12-18' }, 2, '2026-12-20', true);
  assert.equal(saved.count, 5);
  assert.equal(saved.shields, 1);
  assert.equal(saved.shieldsUsed, 1);
  assert.match(saved.notice ?? '', /Streak Shield/);
  const freeMiss = applyStreakWithShields({ count: 4, freezes: 0, lastDay: '2026-12-18' }, 2, '2026-12-20', false);
  assert.equal(freeMiss.count, 1);
  assert.equal(freeMiss.shieldsUsed, 0);
});

test('Plus Closet items stay gated for Free users and survive a lapse', () => {
  const plusItems = REWARDS.filter((item) => item.plusOnly);
  assert.ok(plusItems.length >= 6);
  assert.ok(plusItems.every((item) => item.rarity === 'Rare' || item.rarity === 'Epic'));
  const crown = REWARDS.find((item) => item.id === 'sunny-crown');
  assert.ok(crown);
  assert.equal(canUnlockReward(crown, false, starterUnlocked()), false);
  assert.equal(canUnlockReward(crown, true, starterUnlocked()), true);
  const freeEarn = newlyUnlocked({ questsCompleted: 10, questRun: 0, streakCount: 0 }, starterUnlocked(), false);
  assert.equal(freeEarn.some((item) => item.id === 'sunny-crown'), false);
  const plusEarn = newlyUnlocked({ questsCompleted: 10, questRun: 0, streakCount: 0 }, starterUnlocked(), true);
  assert.equal(plusEarn.some((item) => item.id === 'sunny-crown'), false);
  const owned = mergeUnlocked(starterUnlocked(), [crown]);
  assert.ok(owned.includes('sunny-crown'));
  assert.deepEqual(keepOwnedOnLapse(owned), owned);
  const drop = monthlyPlusDrop(starterUnlocked(), '2026-12-20', null, true);
  assert.equal(drop.item?.plusOnly, true);
  assert.equal(monthlyPlusDrop(starterUnlocked(), '2026-12-21', '2026-12', true).item, null);
  assert.equal(monthlyPlusDrop(starterUnlocked(), '2026-12-20', null, false).item, null);
});
