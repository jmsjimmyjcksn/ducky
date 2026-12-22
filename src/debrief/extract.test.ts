import assert from 'node:assert/strict';
import { test } from 'node:test';

import { captureDuckytin } from './capture.ts';

const now = new Date('2026-12-07T12:00:00Z');

function draftFrom(transcript: string, people: { id: string; name: string }[] = []) {
  const groups = captureDuckytin({ text: transcript, source: 'debrief', people, now });
  const primary = [...groups].sort((a, b) => b.lore.length - a.lore.length)[0];
  return {
    transcript: transcript.trim(),
    personId: primary?.personId ?? null,
    personName: primary?.personName ?? 'Someone',
    memories: primary?.lore ?? [],
    quests: primary?.quests ?? [],
    captures: groups,
  };
}

test('spoken words become a draft with the transcript, memories, and quests', () => {
  const draft = draftFrom("Maya's interview is Thursday.", [{ id: 'maya', name: 'Maya' }]);
  assert.equal(draft.transcript, "Maya's interview is Thursday.");
  assert.equal(draft.personName, 'Maya');
  assert.equal(draft.personId, 'maya');
  assert.equal(draft.memories.length > 0, true);
  assert.equal(draft.quests.length > 0, true);
  assert.match(draft.quests[0]?.title ?? '', /good-luck text/i);
  assert.equal(draft.captures[0]?.quests.length, draft.quests.length);
});

test('a lowercase spoken debrief still drafts memories and quests', () => {
  const draft = draftFrom('sam said she loves oat-milk lattes');
  assert.equal(draft.personName, 'Sam');
  assert.equal(draft.memories.some((memory) => memory.kind === 'like'), true);
  assert.equal(draft.quests.some((quest) => /oat-milk latte/i.test(quest.title)), true);
});
