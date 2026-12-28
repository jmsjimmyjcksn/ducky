import assert from 'node:assert/strict';
import { test } from 'node:test';

import { beginMessagingHandoff, noteMessagingAppState, takeMessagingReturn } from './handoff.ts';

test('the reach question waits until Ducktin opened Messages and the app was left', () => {
  assert.equal(takeMessagingReturn(), null);
  beginMessagingHandoff('sam');
  assert.equal(takeMessagingReturn(), null);
  noteMessagingAppState('background');
  assert.equal(takeMessagingReturn(), 'sam');
  noteMessagingAppState('background');
  assert.equal(takeMessagingReturn(), null);
});
