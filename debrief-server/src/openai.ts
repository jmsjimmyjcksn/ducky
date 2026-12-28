import { extractJsonSchema, type ExtractRequest, type ExtractResult } from './schema.ts';
import { readExtractResult, separateThoughtsAndQuests } from './validate.ts';

const SYSTEM = `You draft a Ducktin debrief. Separate two things.
Thought notes are facts, preferences, life updates, feelings, or context about the person. They are not tasks.
Quests are concrete actions the user could choose to do: a check-in, errand, promise, or follow-up. Quests are offers, never orders.
Do not turn a plain fact into a quest unless the speaker asked for an action or a dated event clearly needs a check-in.
Match personName to selectedPersonName or one of pondNames when the transcript supports it.
Return only the JSON schema.`;

export type ModelCaller = (request: ExtractRequest) => Promise<ExtractResult>;

export function createOpenAiCaller(apiKey: string, fetchImpl: typeof fetch = fetch): ModelCaller {
  return async (request) => {
    const response = await fetchImpl('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        temperature: 0,
        response_format: {
          type: 'json_schema',
          json_schema: {
            name: 'debrief_extract',
            strict: true,
            schema: extractJsonSchema,
          },
        },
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
    if (!response.ok) {
      throw new Error('model_failed');
    }
    const payload = (await response.json()) as { choices?: { message?: { content?: string } }[] };
    const content = payload.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error('model_empty');
    }
    const parsed = readExtractResult(JSON.parse(content) as unknown);
    if (!parsed) {
      throw new Error('model_schema');
    }
    return separateThoughtsAndQuests(parsed);
  };
}
