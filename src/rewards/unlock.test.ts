import assert from 'node:assert/strict';
import { test } from 'node:test';

import { REWARDS, STARTER_REWARD_IDS, unlockLabel } from './catalog.ts';
import {
  equipItem,
  mergeUnlocked,
  newlyUnlocked,
  nextQuestReward,
  questRewardProgress,
  sanitizeLook,
  starterUnlocked,
  triggerMet,
} from './unlock.ts';

test('the closet catalog has 24 to 28 items across five categories', () => {
  assert.ok(REWARDS.length >= 24 && REWARDS.length <= 28);
  const categories = new Set(REWARDS.map((item) => item.category));
  assert.deepEqual([...categories].sort(), ['Accessories', 'Backgrounds', 'Hats', 'Shoes', 'Wings']);
  assert.equal(STARTER_REWARD_IDS.length, 3);
});

test('starters unlock immediately and later gifts wait for quests or streaks', () => {
  const owned = starterUnlocked();
  assert.deepEqual(owned, ['quiet-white', 'cozy-beanie', 'tiny-bowtie']);
  const fresh = newlyUnlocked({ questsCompleted: 0, questRun: 0, streakCount: 0 }, owned);
  assert.deepEqual(fresh.map((item) => item.id), []);
  const firstQuest = newlyUnlocked({ questsCompleted: 1, questRun: 1, streakCount: 1 }, owned);
  assert.deepEqual(
    firstQuest.map((item) => item.id).sort(),
    ['explorer-cap', 'morning-pond'],
  );
});

test('quest, run, and streak triggers unlock the matching closet gifts', () => {
  assert.equal(triggerMet({ kind: 'quests', count: 3 }, { questsCompleted: 2, questRun: 2, streakCount: 0 }), false);
  assert.equal(triggerMet({ kind: 'quests', count: 3 }, { questsCompleted: 3, questRun: 1, streakCount: 0 }), true);
  assert.equal(triggerMet({ kind: 'questRun', count: 3 }, { questsCompleted: 3, questRun: 3, streakCount: 0 }), true);
  assert.equal(triggerMet({ kind: 'streak', days: 7 }, { questsCompleted: 0, questRun: 0, streakCount: 7 }), true);
  const owned = mergeUnlocked(starterUnlocked(), newlyUnlocked({ questsCompleted: 3, questRun: 3, streakCount: 2 }, starterUnlocked()));
  assert.ok(owned.includes('bucket-hat'));
  assert.ok(owned.includes('sparkle-mittens'));
  assert.equal(owned.includes('paper-airplane'), false);
  assert.ok(owned.includes('rain-boots'));
  const plusOwned = mergeUnlocked(
    starterUnlocked(),
    newlyUnlocked({ questsCompleted: 3, questRun: 3, streakCount: 2 }, starterUnlocked(), true),
  );
  assert.ok(plusOwned.includes('paper-airplane'));
  assert.equal(unlockLabel({ kind: 'quests', count: 3 }), 'Complete 3 quests');
  assert.equal(unlockLabel({ kind: 'streak', days: 7 }), '7-day streak');
});

test('equip toggles wearables and keeps a background on', () => {
  const owned = [...starterUnlocked(), 'explorer-cap'];
  let look = sanitizeLook(null, owned);
  look = equipItem(look, 'explorer-cap', owned);
  assert.equal(look.hat, 'explorer-cap');
  look = equipItem(look, 'explorer-cap', owned);
  assert.equal(look.hat, null);
  look = equipItem(look, 'quiet-white', owned);
  assert.equal(look.background, 'quiet-white');
  look = equipItem(look, 'golden-halo', owned);
  assert.equal(look.hat, null);
});

test('an empty hat or bow stays empty instead of putting starters back on', () => {
  const owned = starterUnlocked();
  const bare = sanitizeLook({ hat: null, accessory: null, shoes: null, wings: null, background: 'quiet-white' }, owned);
  assert.equal(bare.hat, null);
  assert.equal(bare.accessory, null);
  const worn = sanitizeLook({ hat: 'cozy-beanie', accessory: 'tiny-bowtie' }, owned);
  assert.equal(worn.hat, 'cozy-beanie');
  const takenOff = sanitizeLook({ ...worn, hat: null, accessory: null }, owned);
  assert.equal(takenOff.hat, null);
  assert.equal(takenOff.accessory, null);
});

test('quest reward progress points at the next locked quest gift', () => {
  const owned = starterUnlocked();
  const next = nextQuestReward(0, owned);
  assert.equal(next?.id, 'explorer-cap');
  assert.deepEqual(questRewardProgress(0, owned), {
    done: 0,
    goal: 1,
    label: '1 quest unlocks a gift',
  });
});
