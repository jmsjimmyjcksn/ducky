# Backlog

Items Jimmy asked to keep, not to build in the current pass.

## Mystery box video loop

A looping video of the mystery box, for the open and reveal screens. The current build uses motion on the box and the reveal instead.

## Debrief model

Jimmy approved the extract server in `debrief-server/`. It calls OpenRouter, default model `openai/gpt-4o-mini`, and `DEBRIEF_MODEL` can switch models. `OPENROUTER_API_KEY` stays on that server. Direct OpenAI is only a fallback when OpenRouter is unset. The app uses `EXPO_PUBLIC_DEBRIEF_API_URL` and asks once before sending a transcript. If the server is unset or fails, the on-device parser still drafts thought notes and quests. Quests stay offers the user confirms. Ducky himself still uses no AI.
