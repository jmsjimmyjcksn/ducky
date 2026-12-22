import assert from 'node:assert/strict';
import { test } from 'node:test';

import { featherAwards } from '../game/rules.ts';
import { captureDuckytin, dedupeQuests, followUpQuestions, mergeLore, pondNudge, QUEST_FEATHERS, type LoreFact } from './capture.ts';

const now = new Date('2026-12-07T12:00:00Z');

function titles(text: string, personName?: string) {
  return captureDuckytin({ text, source: 'debrief', now, personName }).flatMap((group) => group.quests.map((quest) => quest.title));
}

test('quest feathers match the approved quest award', () => {
  assert.equal(QUEST_FEATHERS, featherAwards.quest);
});

test('an interview on Thursday becomes a Wednesday-night good-luck quest', () => {
  const [group] = captureDuckytin({
    text: "Maya's interview is Thursday.",
    source: 'debrief',
    now,
  });
  assert.equal(group?.personName, 'Maya');
  assert.equal(group?.lore.some((item) => item.kind === 'work' && item.aboutDate === '2026-12-10'), true);
  assert.equal(group?.quests[0]?.title, "Maya's interview is Thursday, send a good-luck text Wednesday night");
  assert.equal(group?.quests[0]?.dueAt, '2026-12-09');
  assert.equal(group?.quests[0]?.feathers, QUEST_FEATHERS);
});

test('a new puppy becomes a settling-in quest', () => {
  assert.deepEqual(titles('Dre got a new puppy.'), ['Ask Dre how the new puppy is settling in']);
});

test('a loved drink becomes a grab quest in her words', () => {
  assert.deepEqual(titles('Sam said she loves oat-milk lattes.'), ['Grab Sam that oat-milk latte she loves']);
});

test('duplicate lore and quests collapse', () => {
  const first = captureDuckytin({ text: 'Sam said she loves oat-milk lattes.', source: 'debrief', now })[0];
  const again = captureDuckytin({
    text: 'Sam loves oat-milk lattes.',
    source: 'typed',
    now,
    existingQuestTitles: first?.quests.map((quest) => quest.title) ?? [],
  })[0];
  const merged = mergeLore(first?.lore ?? [], again?.lore ?? []);
  assert.equal(merged.filter((item) => item.kind === 'like').length, 1);
  assert.equal(again?.quests.length, 0);
  const repeated = dedupeQuests(first?.quests ?? [], first?.quests.map((quest) => quest.title) ?? []);
  assert.equal(repeated.length, 0);
});

test('follow-ups fill the gaps and stop at three', () => {
  const empty = followUpQuestions([]);
  assert.equal(empty.length, 3);
  assert.match(empty[0] ?? '', /birthday/i);
  assert.match(empty[1] ?? '', /love doing together/i);
  assert.match(empty[2] ?? '', /coming up/i);
  const full: LoreFact[] = [
    { kind: 'birthday', title: 'March 4', detail: 'Birthday March 4', source: 'debrief', aboutDate: '2027-03-04' },
    { kind: 'like', title: 'walks', detail: 'loves walks', source: 'debrief', aboutDate: null },
    { kind: 'event', title: 'trip', detail: 'trip next week', source: 'debrief', aboutDate: null },
    { kind: 'preference', title: 'texts', detail: 'prefers texts', source: 'debrief', aboutDate: null },
  ];
  assert.deepEqual(followUpQuestions(full), []);
});

test('a thin dossier gets one gentle question, and rest mode stays quiet', () => {
  const people = [{ id: 'maya', name: 'Maya', lore: [] }];
  assert.equal(pondNudge({ resting: true, askedToday: false, people }), null);
  assert.equal(pondNudge({ resting: false, askedToday: true, people }), null);
  const nudge = pondNudge({ resting: false, askedToday: false, people });
  assert.equal(nudge?.personId, 'maya');
  assert.match(nudge?.question ?? '', /birthday/i);
  assert.equal(pondNudge({ resting: false, askedToday: false, people: [{ id: 'maya', name: 'Maya', lore: [{ kind: 'like' }, { kind: 'event' }] }] }), null);
});

test('a spoken lowercase debrief still finds the person, memories, and a quest', () => {
  const [group] = captureDuckytin({
    text: "i talked to maya she loves oat-milk lattes and her interview is thursday",
    source: 'debrief',
    now,
    people: [{ id: 'maya', name: 'Maya' }],
  });
  assert.equal(group?.personName, 'Maya');
  assert.equal(group?.personId, 'maya');
  assert.equal(group?.lore.some((item) => item.kind === 'like'), true);
  assert.equal(group?.quests.some((quest) => /maya/i.test(quest.title)), true);
});

test('a spoken note still becomes a follow-up quest', () => {
  const [group] = captureDuckytin({
    text: 'I saw Dre after the show and we talked about the new apartment.',
    source: 'debrief',
    now,
  });
  assert.equal(group?.personName, 'Dre');
  assert.equal((group?.lore.length ?? 0) > 0, true);
  assert.equal(group?.quests[0]?.title, 'Check in with Dre');
});
