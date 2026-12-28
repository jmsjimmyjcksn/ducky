import assert from 'node:assert/strict';
import { test } from 'node:test';

import { GROWTH_THRESHOLDS, PLACEHOLDER_GROWTH_STAGE, canWearHat, currentGrowthStage, nextGrowthStage, nextWorldChange } from './growth.ts';

test('growth thresholds stay unset and the placeholder stage is Young Ducky', () => {
  assert.equal(GROWTH_THRESHOLDS, null);
  assert.equal(PLACEHOLDER_GROWTH_STAGE, 3);
  assert.equal(currentGrowthStage(), 3);
  assert.equal(currentGrowthStage(5), 5);
  assert.equal(currentGrowthStage(1), 1);
  assert.equal(currentGrowthStage(9), 3);
  assert.equal(nextGrowthStage(3), 3);
  assert.equal(nextGrowthStage(5), 5);
  assert.match(nextWorldChange(3), /String lights/);
});

test('the hatchling does not wear a hat', () => {
  assert.equal(canWearHat(1), false);
  assert.equal(canWearHat(3), true);
});
