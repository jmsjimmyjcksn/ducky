import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  MYSTERY_BOX_COST,
  MYSTERY_BOX_ODDS,
  MYSTERY_DAILY_OPENS,
  mysteryDayKey,
  opensLeft,
  pickMysteryKind,
  rollMysteryPrize,
} from './mystery.ts';

test('the mystery box is a 50 Feather roll with three daily opens', () => {
  assert.equal(MYSTERY_BOX_COST, 50);
  assert.equal(MYSTERY_DAILY_OPENS, 3);
  assert.deepEqual(MYSTERY_BOX_ODDS, { outfit: 40, pond: 30, feathers: 20, rare: 10 });
  assert.equal(opensLeft(0, 0), 3);
  assert.equal(opensLeft(3, 0), 0);
  assert.equal(opensLeft(3, 1), 1);
});

test('the mystery day turns over at 9 AM', () => {
  assert.equal(mysteryDayKey(new Date('2026-12-28T08:59:00')), '2026-12-27');
  assert.equal(mysteryDayKey(new Date('2026-12-28T09:00:00')), '2026-12-28');
});

test('the roll is weighted toward outfit and pond, with rare uncommon', () => {
  assert.equal(pickMysteryKind(0), 'outfit');
  assert.equal(pickMysteryKind(0.39), 'outfit');
  assert.equal(pickMysteryKind(0.4), 'pond');
  assert.equal(pickMysteryKind(0.7), 'feathers');
  assert.equal(pickMysteryKind(0.9), 'rare');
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
