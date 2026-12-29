# Ducktin debrief extract server

This small server drafts thought notes and quests from a debrief transcript. The iPhone app never holds a model key.

## What it does

`POST /v1/debrief/extract` accepts:

```json
{
  "transcript": "Sam loves oat milk and has an interview on Thursday.",
  "selectedPersonName": "Sam",
  "pondNames": ["Sam", "Riley"]
}
```

By default it calls OpenRouter at `https://openrouter.ai/api/v1/chat/completions` with `openai/gpt-4o-mini` and a strict JSON schema. Change `DEBRIEF_MODEL` to switch models with no code change. The server always validates the draft against the same schema. If the model cannot return that shape, the endpoint returns an error and the app falls back to the on-device parser.

The response is:

- `personName`
- `memories`: thought notes and facts, not tasks
- `quests`: concrete follow-ups the user can choose to do
- `followUps`: up to three short questions

`GET /health` returns `{ "ok": true, "modelConfigured": true }` when a model key is present. If the key is missing, health still responds and `POST /v1/debrief/extract` returns `{ "error": "model_unconfigured" }` instead of crashing.

## Environment

| Name | Required | Role |
| --- | --- | --- |
| `OPENROUTER_API_KEY` | yes, unless using the OpenAI fallback | OpenRouter key. Server only. Never put this in the app. |
| `OPENAI_API_KEY` | no | Used only when `OPENROUTER_API_KEY` is unset. |
| `DEBRIEF_MODEL` | no | Defaults to `openai/gpt-4o-mini`. |
| `DEBRIEF_HTTP_REFERER` | no | Sent to OpenRouter as `HTTP-Referer`. Defaults to `https://ducktin-legal.apps.grok.bot`. |
| `DEBRIEF_SHARED_SECRET` | yes | Extract requests need `Authorization: Bearer <secret>`. |
| `PORT` | no | Defaults to `8787`. |

OpenRouter requests also send `X-Title: Ducktin`. The server does not log transcript text.

## Run locally

```sh
cd debrief-server
OPENROUTER_API_KEY=... DEBRIEF_SHARED_SECRET=... npm start
npm test
```

## Deploy

1. Host this folder on any Node 22+ service, including Grok Build. The start command is `npm start`, and the process listens on `PORT`.
2. Set `OPENROUTER_API_KEY` in that host's secret store. On Grok Build, add it under Apps > App Secrets. Do not put the key in git.
3. `DEBRIEF_MODEL` defaults to `openai/gpt-4o-mini`. `DEBRIEF_HTTP_REFERER` defaults to `https://ducktin-legal.apps.grok.bot`.
4. Set `DEBRIEF_SHARED_SECRET`. Optionally set `OPENAI_API_KEY`.
5. Point the app at the public URL with `EXPO_PUBLIC_DEBRIEF_API_URL`.
6. Also set `EXPO_PUBLIC_DEBRIEF_SHARED_SECRET` in the EAS environment to the same shared secret. That value is a gate, not a model key, and it will be visible in the app binary.

Do not put `OPENROUTER_API_KEY` or `OPENAI_API_KEY` in `.env` as an `EXPO_PUBLIC_` value, in `app.json`, or in the repo.
