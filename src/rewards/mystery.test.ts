import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  MYSTERY_BOX_COST,
  MYSTERY_BOX_ODDS,
  MYSTERY_DAILY_OPENS,
  MYSTERY_RARE_FEATHERS,
  MYSTERY_RARE_PITY,
  mysteryDayKey,
  opensLeft,
  pickMysteryKind,
  rollMysteryPrize,
} from './mystery.ts';

test('the mystery box is a 50 Feather roll with one daily open', () => {
  assert.equal(MYSTERY_BOX_COST, 50);
  assert.equal(MYSTERY_DAILY_OPENS, 1);
  assert.deepEqual(MYSTERY_BOX_ODDS, { outfit: 46, pond: 28, feathers: 18, rare: 8 });
  assert.equal(opensLeft(0, 0), 1);
  assert.equal(opensLeft(1, 0), 0);
  assert.equal(opensLeft(1, 1), 1);
  assert.equal(opensLeft(0, 0, true), 2);
  assert.equal(opensLeft(1, 0, true), 1);
  assert.equal(opensLeft(2, 0, true), 0);
});

test('the mystery day turns over at 9 AM', () => {
  assert.equal(mysteryDayKey(new Date('2026-12-28T08:59:00')), '2026-12-27');
  assert.equal(mysteryDayKey(new Date('2026-12-28T09:00:00')), '2026-12-28');
});

test('the daily roll is weighted toward a keepable outfit or pond piece', () => {
  assert.equal(pickMysteryKind(0), 'outfit');
  assert.equal(pickMysteryKind(0.45), 'outfit');
  assert.equal(pickMysteryKind(0.46), 'pond');
  assert.equal(pickMysteryKind(0.74), 'feathers');
  assert.equal(pickMysteryKind(0.92), 'rare');
  assert.equal(pickMysteryKind(0.99), 'rare');
});

test('a duplicate outfit waits for a stack or 15 Feather choice', () => {
  const prize = rollMysteryPrize({
    kindRoll: 0,
    itemRoll: 0,
    ownedRewards: ['cozy-beanie', 'explorer-cap', 'bucket-hat', 'tiny-bowtie', 'round-glasses', 'rain-boots', 'sparkle-mittens', 'cozy-cuffs'],
    ownedDecor: [],
    isPlus: false,
  });
  assert.equal(prize.kind, 'outfit');
  assert.equal(prize.duplicate, true);
  assert.equal(prize.choice, null);
  assert.equal(prize.feathers, 0);
  assert.equal(prize.rewardId, 'cozy-beanie');
});

test('a fresh outfit roll grants an unowned common wearable', () => {
  const prize = rollMysteryPrize({
    kindRoll: 0.1,
    itemRoll: 0,
    ownedRewards: [],
    ownedDecor: [],
    isPlus: false,
  });
  assert.equal(prize.kind, 'outfit');
  assert.equal(prize.duplicate, false);
  assert.ok(prize.rewardId);
  assert.equal(prize.feathers, 0);
});

test('a free rare roll pays a feather jackpot, and pity forces that rare', () => {
  const rolled = rollMysteryPrize({
    kindRoll: 0.99,
    itemRoll: 0,
    ownedRewards: [],
    ownedDecor: [],
    isPlus: false,
  });
  assert.equal(rolled.kind, 'rare');
  assert.equal(rolled.feathers, MYSTERY_RARE_FEATHERS);
  const pity = rollMysteryPrize({
    kindRoll: 0,
    itemRoll: 0,
    ownedRewards: [],
    ownedDecor: [],
    isPlus: false,
    dry: MYSTERY_RARE_PITY - 1,
  });
  assert.equal(pity.kind, 'rare');
  assert.equal(pity.feathers, MYSTERY_RARE_FEATHERS);
});
