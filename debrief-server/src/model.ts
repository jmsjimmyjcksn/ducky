import { extractJsonSchema, type ExtractRequest, type ExtractResult } from './schema.ts';
import { readExtractResult, separateThoughtsAndQuests } from './validate.ts';

const SYSTEM = `You draft a Ducktin debrief. Separate two things.
Thought notes are facts, preferences, life updates, feelings, or context about the person. They are not tasks.
Quests are concrete actions the user could choose to do: a check-in, errand, promise, or follow-up. Quests are offers, never orders.
Do not turn a plain fact into a quest unless the speaker asked for an action or a dated event clearly needs a check-in.
Match personName to selectedPersonName or one of pondNames when the transcript supports it.
Return only the JSON schema.`;

export const DEFAULT_MODEL = 'openai/gpt-4o-mini';
export const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
export const OPENAI_URL = 'https://api.openai.com/v1/chat/completions';
export const OPENROUTER_REFERER = 'https://ducktin-legal.apps.grok.bot';

export type ModelCaller = (request: ExtractRequest) => Promise<ExtractResult>;

export type ProviderConfig = {
  apiKey: string;
  endpoint: string;
  model: string;
  headers?: Record<string, string>;
};

export function resolveProvider(env: NodeJS.ProcessEnv = process.env): ProviderConfig {
  const model = env.DEBRIEF_MODEL?.trim() || DEFAULT_MODEL;
  const openRouterKey = env.OPENROUTER_API_KEY?.trim() ?? '';
  if (openRouterKey) {
    return {
      apiKey: openRouterKey,
      endpoint: OPENROUTER_URL,
      model,
      headers: {
        'HTTP-Referer': env.DEBRIEF_HTTP_REFERER?.trim() || OPENROUTER_REFERER,
        'X-Title': 'Ducktin',
      },
    };
  }
  const openAiKey = env.OPENAI_API_KEY?.trim() ?? '';
  if (openAiKey) {
    return {
      apiKey: openAiKey,
      endpoint: OPENAI_URL,
      model: model.startsWith('openai/') ? model.slice('openai/'.length) : model,
    };
  }
  throw new Error('missing_api_key');
}

function jsonSchemaFormat() {
  return {
    type: 'json_schema',
    json_schema: {
      name: 'debrief_extract',
      strict: true,
      schema: extractJsonSchema,
    },
  };
}

function looksUnsupported(status: number, body: string): boolean {
  if (status !== 400 && status !== 404 && status !== 422) {
    return false;
  }
  return /response_format|json_schema|structured output|not support/i.test(body);
}

function extractJson(content: string): unknown {
  const trimmed = content.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return JSON.parse(fenced?.[1] ?? trimmed) as unknown;
}

async function complete(
  config: ProviderConfig,
  request: ExtractRequest,
  fetchImpl: typeof fetch,
  structured: boolean,
): Promise<{ ok: boolean; status: number; body: string }> {
  const response = await fetchImpl(config.endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      'Content-Type': 'application/json',
      ...config.headers,
    },
    body: JSON.stringify({
      model: config.model,
      temperature: 0,
      ...(structured ? { response_format: jsonSchemaFormat() } : {}),
      messages: [
        { role: 'system', content: SYSTEM },
        {
          role: 'user',
          content: JSON.stringify({
            transcript: request.transcript,
            selectedPersonName: request.selectedPersonName,
            pondNames: request.pondNames,
          }),
        },
      ],
    }),
  });
  return { ok: response.ok, status: response.status, body: await response.text() };
}

function readDraft(body: string): ExtractResult {
  const payload = JSON.parse(body) as { choices?: { message?: { content?: string } }[] };
  const content = payload.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('model_empty');
  }
  const parsed = readExtractResult(extractJson(content));
  if (!parsed) {
    throw new Error('model_schema');
  }
  return separateThoughtsAndQuests(parsed);
}

export function createModelCaller(config: ProviderConfig, fetchImpl: typeof fetch = fetch): ModelCaller {
  return async (request) => {
    const first = await complete(config, request, fetchImpl, true);
    if (first.ok) {
      return readDraft(first.body);
    }
    if (!looksUnsupported(first.status, first.body)) {
      throw new Error('model_failed');
    }
    const second = await complete(config, request, fetchImpl, false);
    if (!second.ok) {
      throw new Error('model_failed');
    }
    return readDraft(second.body);
  };
}

export function createCallerFromEnv(env: NodeJS.ProcessEnv = process.env, fetchImpl: typeof fetch = fetch): ModelCaller {
  return createModelCaller(resolveProvider(env), fetchImpl);
}
