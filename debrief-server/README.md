# Ducktin debrief extract server

This small server drafts thought notes and quests from a debrief transcript. The iPhone app never holds the OpenAI key.

## What it does

`POST /v1/debrief/extract` accepts:

```json
{
  "transcript": "Sam loves oat milk and has an interview on Thursday.",
  "selectedPersonName": "Sam",
  "pondNames": ["Sam", "Riley"]
}
```

It calls OpenAI `gpt-4o-mini` with a strict JSON schema and returns:

- `personName`
- `memories`: thought notes and facts, not tasks
- `quests`: concrete follow-ups the user can choose to do
- `followUps`: up to three short questions

`GET /health` returns `{ "ok": true }`.

## Environment

| Name | Required | Role |
| --- | --- | --- |
| `OPENAI_API_KEY` | yes | OpenAI key. Server only. Never put this in the app. |
| `DEBRIEF_SHARED_SECRET` | no | If set, requests need `Authorization: Bearer <secret>`. |
| `PORT` | no | Defaults to `8787`. |

The server does not log transcript text.

## Run locally

```sh
cd debrief-server
OPENAI_API_KEY=... npm start
npm test
```

## Deploy

1. Host this folder on any Node 22+ service.
2. Set `OPENAI_API_KEY` in that host's secret store.
3. Optionally set `DEBRIEF_SHARED_SECRET`.
4. Point the app at the public URL with `EXPO_PUBLIC_DEBRIEF_API_URL`.
5. If you set a shared secret, also set `EXPO_PUBLIC_DEBRIEF_SHARED_SECRET` in the EAS environment. That value is a gate, not the OpenAI key, and it will be visible in the app binary.

Do not put `OPENAI_API_KEY` in `.env` as an `EXPO_PUBLIC_` value, in `app.json`, or in the repo.
