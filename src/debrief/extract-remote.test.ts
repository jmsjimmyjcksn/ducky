import assert from 'node:assert/strict';
import { test } from 'node:test';

import { extractDebrief, mockExtract } from './extract.ts';

test('extract falls back to the on-device parser when the server fails', async () => {
  const previous = process.env.EXPO_PUBLIC_DEBRIEF_API_URL;
  process.env.EXPO_PUBLIC_DEBRIEF_API_URL = 'https://extract.example';
  const draft = await extractDebrief('Sam loves oat milk.', [{ id: 'sam', name: 'Sam' }], {
    allowNetwork: true,
    fetchImpl: async () => new Response('nope', { status: 502 }),
  });
  process.env.EXPO_PUBLIC_DEBRIEF_API_URL = previous;
  const local = mockExtract('Sam loves oat milk.', [{ id: 'sam', name: 'Sam' }]);
  assert.equal(draft.transcript, local.transcript);
  assert.equal(draft.personName, 'Sam');
});

test('extract uses the server draft when the response matches the review shape', async () => {
  const previous = process.env.EXPO_PUBLIC_DEBRIEF_API_URL;
  process.env.EXPO_PUBLIC_DEBRIEF_API_URL = 'https://extract.example';
  const draft = await extractDebrief('Sam has an interview Thursday.', [{ id: 'sam', name: 'Sam' }], {
    allowNetwork: true,
    selectedPersonName: 'Sam',
    fetchImpl: async (_url, init) => {
      const body = JSON.parse(String(init?.body)) as { transcript: string; pondNames: string[] };
      assert.equal(body.transcript, 'Sam has an interview Thursday.');
      assert.deepEqual(body.pondNames, ['Sam']);
      return Response.json({
        personName: 'Sam',
        memories: [{ kind: 'event', title: 'Interview Thursday', detail: 'Sam has an interview Thursday.', aboutDate: null }],
        quests: [{ title: 'Send Sam a good-luck text', sourceLine: 'interview Thursday', energyMinutes: 2, dueAt: null }],
        followUps: [],
      });
    },
  });
  process.env.EXPO_PUBLIC_DEBRIEF_API_URL = previous;
  assert.equal(draft.personId, 'sam');
  assert.equal(draft.memories[0]?.title, 'Interview Thursday');
  assert.equal(draft.quests[0]?.title, 'Send Sam a good-luck text');
});
