import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  canMarkPostcardReturned,
  morningSendAlreadyCounted,
  postcardStatusAfterSave,
  requirePersonId,
  requireThought,
} from './backend.ts';

test('writes refuse a missing person', () => {
  assert.throws(() => requirePersonId('sam', false), /not on this phone/);
  assert.throws(() => requirePersonId('  ', true), /not on this phone/);
  assert.equal(requirePersonId('sam', true), 'sam');
});

test('a thought needs words', () => {
  assert.throws(() => requireThought('   '), /needs words/);
  assert.equal(requireThought('  Sam started a new job  '), 'Sam started a new job');
});

test('the same morning send counts once', () => {
  assert.equal(
    morningSendAlreadyCounted({
      personId: 'sam',
      today: '2026-12-28',
      sendPersonId: 'sam',
      sendCompletedDay: '2026-12-28',
    }),
    true,
  );
  assert.equal(
    morningSendAlreadyCounted({
      personId: 'sam',
      today: '2026-12-28',
      sendPersonId: 'sam',
      sendCompletedDay: '2026-12-27',
    }),
    false,
  );
});

test('a saved postcard stays sent until a hosted return exists', () => {
  assert.equal(postcardStatusAfterSave(), 'sent');
  assert.equal(canMarkPostcardReturned(null), false);
  assert.equal(canMarkPostcardReturned('https://example.invalid/card'), true);
});
