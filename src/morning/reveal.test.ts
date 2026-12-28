import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  buildMorningReveal,
  pickMorningPerson,
  quietMorningPeople,
  replyMorningReady,
  sendReturnCounts,
  starterMessage,
  warmthLine,
} from './reveal.ts';

const sam = { id: 'sam', name: 'Sam Lee', lastContactAt: '2026-12-01T00:00:00.000Z', createdAt: '2026-11-01T00:00:00.000Z' };
const riley = { id: 'riley', name: 'Riley', lastContactAt: '2026-12-20T00:00:00.000Z', createdAt: '2026-11-02T00:00:00.000Z' };
const never = { id: 'never', name: 'Mom', lastContactAt: null, createdAt: '2026-12-10T00:00:00.000Z' };

test('morning offers the quiet people before locking onto one name', () => {
  const now = Date.parse('2026-12-28T09:00:00.000Z');
  const recent = { id: 'june', name: 'June', lastContactAt: '2026-12-27T00:00:00.000Z', createdAt: '2026-11-03T00:00:00.000Z' };
  const quiet = quietMorningPeople([sam, riley, never, recent], now);
  assert.deepEqual(
    quiet.map((person) => person.id),
    ['never', 'sam', 'riley'],
  );
});

test('morning reveal picks one person, the one gone longest', () => {
  assert.equal(pickMorningPerson([sam, riley, never])?.id, 'never');
  assert.equal(pickMorningPerson([sam, riley])?.id, 'sam');
  assert.equal(pickMorningPerson([]), null);
});

test('warmth leads with a caught thought, and the starter uses saved history', () => {
  const memories = [
    {
      duckytinId: 'sam',
      title: 'the new job',
      detail: 'Sam started a new job.',
      source: 'thought',
      createdAt: '2026-12-21T00:00:00.000Z',
    },
  ];
  assert.equal(warmthLine(sam, memories), 'Sam started a new job.');
  assert.equal(starterMessage(sam, [{ duckytinId: 'sam', text: 'How is the new job?' }], memories), 'How is the new job?');
});

test('the same morning keeps the same person', () => {
  const reveal = buildMorningReveal({
    people: [sam, riley],
    memories: [],
    starters: [],
    now: Date.parse('2026-12-28T09:00:00.000Z'),
    heldPersonId: 'riley',
    heldDay: '2026-12-28',
  });
  assert.equal(reveal?.person.id, 'riley');
  assert.match(reveal?.gap ?? '', /days since you reached out/);
});

test('Reply Morning stays off without a stored reply, and Ducktin never infers one', () => {
  assert.equal(replyMorningReady(null), false);
  assert.equal(replyMorningReady({ personId: 'sam', note: null }), false);
  assert.equal(replyMorningReady({ personId: 'sam', note: 'Hey!' }), true);
});

test('an instant return does not count as a real send interval', () => {
  const started = '2026-12-28T09:00:00.000Z';
  assert.equal(sendReturnCounts(started, Date.parse(started) + 5_000), false);
  assert.equal(sendReturnCounts(started, Date.parse(started) + 60_000), true);
});
