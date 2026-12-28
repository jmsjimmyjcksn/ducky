import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createOpenAiCaller } from './openai.ts';
import { createDebriefServer } from './server.ts';
import { readExtractRequest, readExtractResult, separateThoughtsAndQuests } from './validate.ts';

test('request validation caps transcript length and keeps only the allowed fields', () => {
  assert.equal(readExtractRequest({ transcript: '', pondNames: [] }), null);
  assert.equal(readExtractRequest({ transcript: 'x'.repeat(4001), pondNames: [] }), null);
  const parsed = readExtractRequest({
    transcript: '  Sam loves oat milk.  ',
    selectedPersonName: 'Sam',
    pondNames: ['Sam', 'Riley'],
  });
  assert.deepEqual(parsed, {
    transcript: 'Sam loves oat milk.',
    selectedPersonName: 'Sam',
    pondNames: ['Sam', 'Riley'],
  });
});

test('schema validation separates thought notes from quests', () => {
  const parsed = readExtractResult({
    personName: 'Sam',
    memories: [
      { kind: 'like', title: 'oat milk', detail: 'Sam loves oat milk.', aboutDate: null },
      { kind: 'note', title: 'Grab oat milk', detail: 'task', aboutDate: null },
    ],
    quests: [{ title: 'Grab oat milk', sourceLine: 'Sam loves oat milk.', energyMinutes: 5, dueAt: null }],
    followUps: ["When's their birthday?"],
  });
  assert.ok(parsed);
  const separated = separateThoughtsAndQuests(parsed);
  assert.equal(separated.memories.length, 1);
  assert.equal(separated.memories[0]?.title, 'oat milk');
  assert.equal(separated.quests[0]?.title, 'Grab oat milk');
});

test('the OpenAI caller uses gpt-4o-mini structured output and does not need a live key', async () => {
  const caller = createOpenAiCaller('test-key', async (_url, init) => {
    const body = JSON.parse(String(init?.body)) as { model: string; response_format: { type: string } };
    assert.equal(body.model, 'gpt-4o-mini');
    assert.equal(body.response_format.type, 'json_schema');
    return new Response(
      JSON.stringify({
        choices: [
          {
            message: {
              content: JSON.stringify({
                personName: 'Sam',
                memories: [{ kind: 'event', title: 'Interview Thursday', detail: 'Sam has an interview Thursday.', aboutDate: '2026-12-31' }],
                quests: [{ title: 'Send Sam a good-luck text Wednesday night', sourceLine: 'interview Thursday', energyMinutes: 2, dueAt: '2026-12-30' }],
                followUps: [],
              }),
            },
          },
        ],
      }),
      { status: 200 },
    );
  });
  const result = await caller({ transcript: 'Sam has an interview Thursday.', selectedPersonName: 'Sam', pondNames: ['Sam'] });
  assert.equal(result.memories[0]?.kind, 'event');
  assert.match(result.quests[0]?.title ?? '', /good-luck/);
});

test('the extract endpoint rejects a bad body and returns a mocked model draft', async () => {
  const server = createDebriefServer(async () => ({
    personName: 'Sam',
    memories: [{ kind: 'like', title: 'oat milk', detail: 'Sam loves oat milk.', aboutDate: null }],
    quests: [{ title: 'Grab Sam oat milk', sourceLine: 'Sam loves oat milk.', energyMinutes: 5, dueAt: null }],
    followUps: [],
  }));
  await new Promise<void>((resolve) => server.listen(0, resolve));
  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : 0;
  const bad = await fetch(`http://127.0.0.1:${port}/v1/debrief/extract`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ transcript: '' }),
  });
  assert.equal(bad.status, 400);
  const ok = await fetch(`http://127.0.0.1:${port}/v1/debrief/extract`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ transcript: 'Sam loves oat milk.', selectedPersonName: 'Sam', pondNames: ['Sam'] }),
  });
  assert.equal(ok.status, 200);
  const draft = (await ok.json()) as { memories: { title: string }[]; quests: { title: string }[] };
  assert.equal(draft.memories[0]?.title, 'oat milk');
  assert.equal(draft.quests[0]?.title, 'Grab Sam oat milk');
  await new Promise<void>((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
});
