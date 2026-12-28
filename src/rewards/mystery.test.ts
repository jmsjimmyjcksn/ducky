import assert from 'node:assert/strict';
import { test } from 'node:test';

import { MYSTERY_BOX_COST, MYSTERY_BOX_ODDS, mysteryBoxReady } from './mystery.ts';

test('mystery box cost and odds stay unset', () => {
  assert.equal(MYSTERY_BOX_COST, null);
  assert.equal(MYSTERY_BOX_ODDS, null);
  assert.equal(mysteryBoxReady(), false);
});
