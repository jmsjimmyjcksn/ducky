import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createCallerFromEnv, createModelCaller, DEFAULT_MODEL, OPENROUTER_URL, resolveProvider } from './model.ts';
import { createDebriefServer } from './server.ts';
import { readExtractRequest, readExtractResult, separateThoughtsAndQuests } from './validate.ts';

const draftJson = {
  personName: 'Sam',
  memories: [{ kind: 'event', title: 'Interview Thursday', detail: 'Sam has an interview Thursday.', aboutDate: '2026-12-31' }],
  quests: [{ title: 'Send Sam a good-luck text Wednesday night', sourceLine: 'interview Thursday', energyMinutes: 2, dueAt: '2026-12-30' }],
  followUps: [],
};

function completion(content: unknown) {
  return new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify(content) } }] }), { status: 200 });
}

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

test('OpenRouter is the default provider and DEBRIEF_MODEL overrides the model', () => {
  const provider = resolveProvider({
    OPENROUTER_API_KEY: 'or-key',
    OPENAI_API_KEY: 'oa-key',
    DEBRIEF_MODEL: 'anthropic/claude-3.5-haiku',
  });
  assert.equal(provider.endpoint, OPENROUTER_URL);
  assert.equal(provider.apiKey, 'or-key');
  assert.equal(provider.model, 'anthropic/claude-3.5-haiku');
  assert.equal(provider.headers?.['X-Title'], 'Ducktin');
  assert.equal(resolveProvider({ OPENROUTER_API_KEY: 'or-key' }).model, DEFAULT_MODEL);
});

test('direct OpenAI is used only when OpenRouter is unset', () => {
  const provider = resolveProvider({ OPENAI_API_KEY: 'oa-key' });
  assert.equal(provider.endpoint, 'https://api.openai.com/v1/chat/completions');
  assert.equal(provider.model, 'gpt-4o-mini');
});

test('the OpenRouter caller uses structured output and the configured model', async () => {
  const caller = createCallerFromEnv(
    { OPENROUTER_API_KEY: 'or-key', DEBRIEF_MODEL: 'openai/gpt-4o-mini' },
    async (url, init) => {
      assert.equal(String(url), OPENROUTER_URL);
      const headers = new Headers(init?.headers);
      assert.equal(headers.get('Authorization'), 'Bearer or-key');
      assert.equal(headers.get('X-Title'), 'Ducktin');
      assert.equal(headers.get('HTTP-Referer'), 'https://ducktin-legal.apps.grok.bot');
      const body = JSON.parse(String(init?.body)) as { model: string; response_format: { type: string } };
      assert.equal(body.model, 'openai/gpt-4o-mini');
      assert.equal(body.response_format.type, 'json_schema');
      return completion(draftJson);
    },
  );
  const result = await caller({ transcript: 'Sam has an interview Thursday.', selectedPersonName: 'Sam', pondNames: ['Sam'] });
  assert.equal(result.memories[0]?.kind, 'event');
  assert.match(result.quests[0]?.title ?? '', /good-luck/);
});

test('a model without structured output is validated server-side and rejected when the shape is wrong', async () => {
  let calls = 0;
  const caller = createModelCaller(
    { apiKey: 'or-key', endpoint: OPENROUTER_URL, model: 'some/plain-model' },
    async (_url, init) => {
      calls += 1;
      const body = JSON.parse(String(init?.body)) as { response_format?: unknown };
      if (calls === 1) {
        assert.ok(body.response_format);
        return new Response(JSON.stringify({ error: { message: 'response_format json_schema is not supported' } }), { status: 400 });
      }
      assert.equal(body.response_format, undefined);
      return completion({ personName: 'Sam', memories: 'nope' });
    },
  );
  await assert.rejects(
    () => caller({ transcript: 'Sam loves oat milk.', selectedPersonName: 'Sam', pondNames: ['Sam'] }),
    /model_schema/,
  );
});

test('health stays up and extract returns a clean error when no model key is set', async () => {
  const previousOpenRouter = process.env.OPENROUTER_API_KEY;
  const previousOpenAi = process.env.OPENAI_API_KEY;
  delete process.env.OPENROUTER_API_KEY;
  delete process.env.OPENAI_API_KEY;
  const server = createDebriefServer(async (request) => createCallerFromEnv()(request), 'test-secret');
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : 0;
  const health = await fetch(`http://127.0.0.1:${port}/health`);
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { ok: true, modelConfigured: false });
  const extract = await fetch(`http://127.0.0.1:${port}/v1/debrief/extract`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer test-secret' },
    body: JSON.stringify({ transcript: 'Sam loves oat milk.', selectedPersonName: 'Sam', pondNames: ['Sam'] }),
  });
  assert.equal(extract.status, 503);
  assert.deepEqual(await extract.json(), { error: 'model_unconfigured' });
  await new Promise<void>((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
  if (previousOpenRouter === undefined) {
    delete process.env.OPENROUTER_API_KEY;
  } else {
    process.env.OPENROUTER_API_KEY = previousOpenRouter;
  }
  if (previousOpenAi === undefined) {
    delete process.env.OPENAI_API_KEY;
  } else {
    process.env.OPENAI_API_KEY = previousOpenAi;
  }
});

test('the extract endpoint rejects a bad body and returns a mocked model draft', async () => {
  const server = createDebriefServer(async () => ({
    personName: 'Sam',
    memories: [{ kind: 'like', title: 'oat milk', detail: 'Sam loves oat milk.', aboutDate: null }],
    quests: [{ title: 'Grab Sam oat milk', sourceLine: 'Sam loves oat milk.', energyMinutes: 5, dueAt: null }],
    followUps: [],
  }), 'test-secret');
  await new Promise<void>((resolve) => server.listen(0, resolve));
  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : 0;
  const denied = await fetch(`http://127.0.0.1:${port}/v1/debrief/extract`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ transcript: 'Sam loves oat milk.', selectedPersonName: 'Sam', pondNames: ['Sam'] }),
  });
  assert.equal(denied.status, 401);
  const bad = await fetch(`http://127.0.0.1:${port}/v1/debrief/extract`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer test-secret' },
    body: JSON.stringify({ transcript: '' }),
  });
  assert.equal(bad.status, 400);
  const ok = await fetch(`http://127.0.0.1:${port}/v1/debrief/extract`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer test-secret' },
    body: JSON.stringify({ transcript: 'Sam loves oat milk.', selectedPersonName: 'Sam', pondNames: ['Sam'] }),
  });
  assert.equal(ok.status, 200);
  const draft = (await ok.json()) as { memories: { title: string }[]; quests: { title: string }[] };
  assert.equal(draft.memories[0]?.title, 'oat milk');
  assert.equal(draft.quests[0]?.title, 'Grab Sam oat milk');
  await new Promise<void>((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
});
