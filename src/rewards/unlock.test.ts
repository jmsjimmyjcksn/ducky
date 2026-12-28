import assert from 'node:assert/strict';
import { test } from 'node:test';

import { FEATHER_PRICE, REWARDS, STARTER_REWARD_IDS, lookBackgroundColor, rewardById, unlockLabel } from './catalog.ts';
import { equipItem, mergeUnlocked, newlyUnlocked, sanitizeLook, starterUnlocked } from './unlock.ts';

test('the closet catalog has 24 to 28 items across five categories', () => {
  assert.ok(REWARDS.length >= 24 && REWARDS.length <= 28);
  const categories = new Set(REWARDS.map((item) => item.category));
  assert.deepEqual([...categories].sort(), ['Accessories', 'Backgrounds', 'Hats', 'Shoes', 'Wings']);
  assert.deepEqual([...STARTER_REWARD_IDS], ['quiet-white']);
});

test('Ducky starts with only the plain background, and clothes cost feathers by rarity', () => {
  assert.deepEqual(starterUnlocked(), ['quiet-white']);
  assert.equal(newlyUnlocked({ questsCompleted: 10, questRun: 3, streakCount: 30 }, starterUnlocked(), true).length, 0);
  assert.equal(rewardById('cozy-beanie')?.featherCost, FEATHER_PRICE.Common);
  assert.equal(rewardById('sunny-crown')?.featherCost, FEATHER_PRICE.Rare);
  assert.equal(rewardById('golden-halo')?.featherCost, FEATHER_PRICE.Epic);
  assert.ok(FEATHER_PRICE.Rare > FEATHER_PRICE.Common);
  assert.ok(FEATHER_PRICE.Epic > FEATHER_PRICE.Rare);
  assert.equal(unlockLabel(rewardById('golden-halo')!), '250 Feathers');
});

test('buying adds the piece, and a bare look stays bare', () => {
  const owned = mergeUnlocked(starterUnlocked(), [rewardById('cozy-beanie')!]);
  assert.ok(owned.includes('cozy-beanie'));
  const bare = sanitizeLook(null, owned);
  assert.equal(bare.hat, null);
  assert.equal(bare.accessory, null);
  assert.equal(bare.background, 'quiet-white');
  assert.equal(lookBackgroundColor(bare.background), '#FFFFFF');
  assert.equal(lookBackgroundColor('missing'), '#FFFFFF');
  let look = equipItem(bare, 'cozy-beanie', owned);
  assert.equal(look.hat, 'cozy-beanie');
  look = equipItem(look, 'cozy-beanie', owned);
  assert.equal(look.hat, null);
});
