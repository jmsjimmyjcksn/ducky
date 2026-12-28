import assert from 'node:assert/strict';
import { test } from 'node:test';

import { chooseDailyNote, NOTE_SENDER } from './plan.ts';

test('rest mode and a turned-off toggle schedule nothing', () => {
  const drifting = { id: 'a', name: 'Sam' };
  assert.equal(chooseDailyNote({ enabled: true, resting: true, drifting, questTitle: null, peepBody: 'peep' }), null);
  assert.equal(chooseDailyNote({ enabled: false, resting: false, drifting, questTitle: null, peepBody: 'peep' }), null);
});

test('a drifting duckytin wins over an open quest', () => {
  const note = chooseDailyNote({
    enabled: true,
    resting: false,
    drifting: { id: 'sam', name: 'Sam' },
    questTitle: 'Say hi',
    peepBody: 'peep',
  });
  assert.equal(note?.title, NOTE_SENDER);
  assert.equal(note?.path, '/(tabs)/today');
  assert.match(note?.body ?? '', /Sam has been quiet/);
  assert.equal((note?.body ?? '').toLowerCase().includes('red'), false);
});

test('an open quest is the note when nobody is drifting', () => {
  const note = chooseDailyNote({
    enabled: true,
    resting: false,
    drifting: null,
    questTitle: 'Say hi',
    peepBody: 'peep',
  });
  assert.equal(note?.body, 'Say hi');
  assert.equal(note?.path, '/(tabs)/today');
});

test('a quiet flock gets one peep', () => {
  const note = chooseDailyNote({
    enabled: true,
    resting: false,
    drifting: null,
    questTitle: null,
    peepBody: 'Ducky saved a spot for a hello.',
  });
  assert.equal(note?.body, 'Ducky saved a spot for a hello.');
  assert.equal(note?.path, '/(tabs)/today');
});
