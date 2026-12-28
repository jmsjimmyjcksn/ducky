import assert from 'node:assert/strict';
import { test } from 'node:test';

import { SEASONAL_ITEMS_PERMANENT, SEASONS_ENABLED, SOCIAL_MODE, TAB_LABELS, funConfig } from './config.ts';

test('Jimmy tab labels and fun defaults stay easy to flip', () => {
  assert.equal(TAB_LABELS.home, 'Morning');
  assert.equal(TAB_LABELS.pond, 'Pond');
  assert.equal(TAB_LABELS.catch, 'Catch');
  assert.equal(TAB_LABELS.ducky, 'Ducky');
  assert.equal(TAB_LABELS.quests, 'Quests');
  assert.equal(TAB_LABELS.debrief, 'Debrief');
  assert.equal(TAB_LABELS.memories, 'Memories');
  assert.equal(`${TAB_LABELS.memories} are coming soon`, 'Memories are coming soon');
  assert.equal(funConfig.pondDecor, 'feathers');
  assert.equal(funConfig.boost, 'magnet');
  assert.equal(funConfig.pondHome, 'ducky');
  assert.equal(SOCIAL_MODE, 'share_card');
  assert.equal(SEASONS_ENABLED, false);
  assert.equal(SEASONAL_ITEMS_PERMANENT, true);
  assert.equal(funConfig.seasonLengthDays, null);
});
