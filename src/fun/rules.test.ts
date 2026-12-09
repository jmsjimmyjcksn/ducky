import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  boostedAmount,
  chestReady,
  CHEST_FEATHERS,
  CHEST_QUESTS,
  decorUnlocked,
  magnetActive,
  magnetMinutesLeft,
  trySpendFeathers,
  magnetUntil,
  MAGNET_MS,
  noteQuestToday,
  streakGlow,
  streakJustReached,
} from './rules.ts';

const now = Date.parse('2026-12-07T15:00:00.000Z');

test('a Feather Magnet lasts one hour and then goes quiet', () => {
  const until = magnetUntil(now);
  assert.equal(Date.parse(until) - now, MAGNET_MS);
  assert.equal(magnetActive(until, now + 1), true);
  assert.equal(magnetActive(until, now + MAGNET_MS), false);
  assert.equal(magnetActive(null, now), false);
  assert.equal(magnetMinutesLeft(until, now + 30 * 60_000), 30);
  assert.equal(boostedAmount(50, true), 100);
  assert.equal(boostedAmount(20, false), 20);
});

test('the bonus chest opens after 3 quests in a day and only once', () => {
  assert.equal(CHEST_QUESTS, 3);
  assert.equal(CHEST_FEATHERS, 30);
  let state = { done: 0, day: null as string | null };
  state = noteQuestToday(state.done, state.day, '2026-12-07');
  state = noteQuestToday(state.done, state.day, '2026-12-07');
  assert.equal(chestReady(state.done, null, '2026-12-07'), false);
  state = noteQuestToday(state.done, state.day, '2026-12-07');
  assert.equal(state.done, 3);
  assert.equal(chestReady(state.done, null, '2026-12-07'), true);
  assert.equal(chestReady(state.done, '2026-12-07', '2026-12-07'), false);
  const nextDay = noteQuestToday(state.done, state.day, '2026-12-08');
  assert.equal(nextDay.done, 1);
});

test('streak glow-ups land at 7, 30 and 100 and a miss is not a glow', () => {
  assert.equal(streakGlow(6), null);
  assert.equal(streakGlow(7), 7);
  assert.equal(streakGlow(29), 7);
  assert.equal(streakGlow(30), 30);
  assert.equal(streakGlow(100), 100);
  assert.equal(streakJustReached(6, 7), 7);
  assert.equal(streakJustReached(7, 8), null);
  assert.equal(streakJustReached(29, 30), 30);
  assert.equal(streakJustReached(99, 100), 100);
  assert.equal(streakJustReached(10, 1), null);
});

test('milestone decorations stay available as the alternate unlock', () => {
  assert.deepEqual(decorUnlocked(0).map((item) => item.id), []);
  assert.deepEqual(decorUnlocked(100).map((item) => item.id), ['lily']);
  assert.deepEqual(decorUnlocked(1000).map((item) => item.id), ['lily', 'lotus', 'reeds', 'lantern']);
});

test('spending Feathers never drops below zero', () => {
  assert.deepEqual(trySpendFeathers(100, 100), { ok: true, feathers: 0 });
  assert.deepEqual(trySpendFeathers(40, 100), { ok: false, shortfall: 60 });
  assert.deepEqual(trySpendFeathers(0, 100), { ok: false, shortfall: 100 });
});
