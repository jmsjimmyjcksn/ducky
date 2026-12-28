# Backlog

Items Jimmy asked to keep, not to build in the current pass.

## Mystery box video loop

A looping video of the mystery box, for the open and reveal screens. The current build uses motion on the box and the reveal instead.

## Debrief model

A model that reads the Debrief transcript and drafts memories and quests. This build uses the on-device parser. A network model needs Jimmy's go, a disclosed first use, and a key that is not stored in the app binary. Quests stay offers the user confirms.

There is no AI key field in the app yet. Do not put a provider key in `.env` as `EXPO_PUBLIC_...`, because Expo inlines that value into the phone binary. The RevenueCat key is the only public key, and it lives in `.env.example` as `EXPO_PUBLIC_REVENUECAT_IOS_KEY` and in the EAS production environment. A Debrief model key belongs on a server Jimmy approves, not in the Ducktin companion. House rules keep Ducky free of AI.
