import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  applyStreak,
  awardFeathers,
  canAddDuckytin,
  contactLabel,
  reachOutAgeLine,
  featherAwards,
  heartsForQuests,
  levelForFeathers,
  levelThreshold,
  monthlyBonusSpots,
  monthsOnMonthly,
  sortQuestsByEase,
  spotLimit,
} from './rules.ts';


test('level thresholds match 100 * n * (n - 1) / 2', () => {
  assert.equal(levelThreshold(1), 0);
  assert.equal(levelThreshold(2), 100);
  assert.equal(levelThreshold(3), 300);
  assert.equal(levelThreshold(4), 600);
  assert.equal(levelForFeathers(0), 1);
  assert.equal(levelForFeathers(299), 2);
  assert.equal(levelForFeathers(300), 3);
  assert.equal(levelForFeathers(470), 3);
  assert.equal(levelForFeathers(600), 4);
});

test('a debrief awards 50 Feathers and can level up', () => {
  const before = awardFeathers(420, 0);
  assert.equal(before.level, 3);
  assert.equal(before.nextThreshold, 600);
  const saved = awardFeathers(420, featherAwards.debrief);
  assert.equal(saved.feathers, 470);
  assert.equal(saved.leveledUp, false);
  assert.ok(Math.abs(saved.progress - 170 / 300) < 0.001);
  const ding = awardFeathers(580, featherAwards.debrief);
  assert.equal(ding.feathers, 630);
  assert.equal(ding.leveledUp, true);
  assert.equal(ding.level, 4);
});

test('quest, ping, and spark amounts stay on the approved numbers', () => {
  assert.equal(awardFeathers(0, featherAwards.quest).feathers, 20);
  assert.equal(awardFeathers(0, featherAwards.ping).feathers, 15);
  assert.equal(awardFeathers(0, featherAwards.spark).feathers, 25);
});

test('hearts follow quests completed with that person', () => {
  assert.equal(heartsForQuests(0), 1);
  assert.equal(heartsForQuests(1), 1);
  assert.equal(heartsForQuests(2), 2);
  assert.equal(heartsForQuests(5), 3);
  assert.equal(heartsForQuests(9), 4);
  assert.equal(heartsForQuests(14), 5);
  assert.equal(heartsForQuests(40), 5);
});

test('streak uses freezes for missed days and never goes negative', () => {
  const first = applyStreak({ count: 0, freezes: 2, lastDay: null }, '2026-12-01');
  assert.deepEqual(first, { count: 1, freezes: 2, lastDay: '2026-12-01' });
  const next = applyStreak(first, '2026-12-02');
  assert.equal(next.count, 2);
  const same = applyStreak(next, '2026-12-02');
  assert.equal(same.count, 2);
  const covered = applyStreak(next, '2026-12-04');
  assert.equal(covered.count, 3);
  assert.equal(covered.freezes, 1);
  const broken = applyStreak({ count: 5, freezes: 0, lastDay: '2026-12-01' }, '2026-12-04');
  assert.equal(broken.count, 1);
  assert.equal(broken.freezes, 0);
});

test('free plan has 5 spots and packs add 5 without a trial', () => {
  assert.equal(spotLimit({ plan: 'free', packSpots: 0, monthlyBonuses: 0 }), 5);
  assert.equal(canAddDuckytin(5, { plan: 'free', packSpots: 0, monthlyBonuses: 0 }), false);
  assert.equal(canAddDuckytin(5, { plan: 'free', packSpots: 5, monthlyBonuses: 0 }), true);
  assert.equal(spotLimit({ plan: 'monthly', packSpots: 5, monthlyBonuses: 5 }), 35);
  assert.equal(spotLimit({ plan: 'monthly', packSpots: 0, monthlyBonuses: 0 }), 25);
});

test('monthly gives 25 spots once and adds 5 only after each later month', () => {
  assert.equal(monthsOnMonthly('2026-12-19', '2026-12-19'), 0);
  assert.equal(monthlyBonusSpots('2026-12-19', '2026-12-19'), 0);
  assert.equal(spotLimit({ plan: 'monthly', packSpots: 0, monthlyBonuses: monthlyBonusSpots('2026-12-19', '2026-12-19') }), 25);
  assert.equal(monthlyBonusSpots('2026-12-19', '2027-01-18'), 0);
  assert.equal(monthlyBonusSpots('2026-12-19', '2027-01-19'), 5);
  assert.equal(spotLimit({ plan: 'monthly', packSpots: 0, monthlyBonuses: 5 }), 30);
  assert.equal(monthlyBonusSpots('2026-12-19', '2027-02-19'), 10);
  assert.equal(spotLimit({ plan: 'monthly', packSpots: 5, monthlyBonuses: 0 }), 30);
});

test('quests sort easiest first', () => {
  const sorted = sortQuestsByEase([
    { energyMinutes: 10, createdAt: 'b', title: 'later' },
    { energyMinutes: 2, createdAt: 'c', title: 'now' },
    { energyMinutes: 2, createdAt: 'a', title: 'first' },
  ]);
  assert.deepEqual(
    sorted.map((quest) => quest.title),
    ['first', 'now', 'later'],
  );
});

test('drifting is a soft state after 14 quiet days, never a penalty number', () => {
  const now = Date.parse('2026-12-15T12:00:00Z');
  assert.equal(contactLabel(null, now).drifting, false);
  assert.equal(contactLabel('2026-12-14T12:00:00Z', now).label, 'Warm & fresh');
  assert.equal(contactLabel('2026-12-10T12:00:00Z', now).label, 'Cozy');
  assert.equal(contactLabel('2026-11-01T12:00:00Z', now).drifting, true);
});

test('reach-out age counts days and weeks without scoring the person', () => {
  const now = Date.parse('2026-12-28T12:00:00Z');
  assert.equal(reachOutAgeLine(null, now), 'No reach-out recorded yet');
  assert.equal(reachOutAgeLine('2026-12-28T08:00:00Z', now), 'Reached out today');
  assert.equal(reachOutAgeLine('2026-12-27T12:00:00Z', now), '1 day since you reached out');
  assert.equal(reachOutAgeLine('2026-12-20T12:00:00Z', now), '8 days since you reached out');
  assert.equal(reachOutAgeLine('2026-12-07T12:00:00Z', now), '3 weeks since you reached out · 21 days');
});
