import assert from 'node:assert/strict';
import { test } from 'node:test';

import { MYSTERY_BOX_COST, MYSTERY_BOX_ODDS, mysteryBoxReady, openMysteryBox } from './mystery.ts';

test('mystery box cost and odds stay unset', () => {
  assert.equal(MYSTERY_BOX_COST, null);
  assert.equal(MYSTERY_BOX_ODDS, null);
  assert.equal(mysteryBoxReady(), false);
  assert.deepEqual(openMysteryBox(40), {
    ok: false,
    feathers: 40,
    reason: 'Cost and odds are not set yet, so this box does not open and does not spend Feathers.',
  });
});
