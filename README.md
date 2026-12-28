# Ducktin

Ducktin (formerly NPCs) is an iOS app, built with Expo, React Native, and TypeScript, that turns real-life connections into a game of collecting what you remember. Jimmy Jackson owns it.

The user is the Head Duck. The whole set of saved people is their Flocktin. Each person is a duckytin. The companion is Ducky, a yellow cartoon duck, rules-based and on device.

## Promise

Save a person in under 30 seconds, talk for 30 seconds after you see them, and Ducktin turns it into Feathers on their card and Quests that keep the connection alive.

## Core loop

1. Add a person fast.
2. After seeing them, a voice Debrief of any length, or a typed note.
3. A local extractor drafts Memories and one Quest. Nothing saves without confirmation.
4. Quack & Save adds 50 Feathers.
5. Quests keep the connection alive. Golden Hearts mark affinity.

## Audience

Adults with ADHD or social awkwardness who want to keep friendships. The launch channel is Jimmy's networker and founder audience.

Ducktin is not a CRM. It does not use sales or pipeline language.

## Status

Jimmy said to start coding from the v6.1 design on 2026-12-02. This build is for review. It is not published and not submitted to Apple. Widgets, leagues, and a real AI provider are not in this build.

The iOS bundle identifier is `com.ducktin.app`. The Android package uses the same id so Continuous Native Generation does not invent a second one. The app version is `1.0.0`.

On 2026-12-01 Jimmy replaced the navy and gold look with a white and yellow palette taken from the logo. The logo is `assets/images/ducktin-logo.jpg`. The app icon and splash are generated from it. Screen background and splash are white. Tokens are in `src/theme/tokens.ts` and [house rules](docs/house-rules.md).

## App

The v6.1 shell is in this repository for review. It is not published.

- First run: egg, hatch, name, one chip, first quest, then the daily-peep ask.
- Tabs: Pond, Quests, Talk, Ducky.
- Local SQLite stores duckytins, memories, quests, feathers, hearts, and streak. `npm test` checks the Feather, level, heart, streak, and spot maths.
- Five free spots. Spot packs and the monthly plan sit behind an entitlement interface. RevenueCat is used when a development build has `EXPO_PUBLIC_REVENUECAT_IOS_KEY`. The default offering expects product `MTM_SUB` (`$rc_monthly`, `plus`, $4.99/mo, no free trial) and consumable `DUCKTIN_SPOTS_5` (`$rc_custom_spots_pack`, $2.99, +5 spots). Web, Expo Go, and an unset key keep the mocked store and show that no payment is taken. Restore Purchases is on Settings and the Subscription screen. The free trial flag is off.
- Voice Debrief has an unlimited count-up timer, a live transcript of what Ducky heard, and Quack & Save for +50 Feathers. Typing is a separate choice and never replaces the microphone. Speech recognition prefers on-device iPhone recognition and falls back to Apple speech if the locale model is missing. The audio is not saved. When `EXPO_PUBLIC_DEBRIEF_API_URL` is set and the user approves the one-time disclosure, the transcript is sent to `debrief-server/`. That server calls OpenRouter, default model `openai/gpt-4o-mini`, and drafts thought notes and quests. The OpenRouter key stays on that server. If the URL is unset or the server fails, the on-device parser drafts the same review screen. No model key is in the binary.
- Privacy, Terms, and Support URLs live in `src/content/links.ts`: `https://ducktin-legal.apps.grok.bot/privacy`, `/terms`, and `/support`. The legal homepage is `https://ducktin-legal.apps.grok.bot`.
- On launch the app reads `https://ducktin-legal.apps.grok.bot/version.json` (`ios.minVersion`, `ios.recommendedVersion`, `ios.storeUrl`). A failed, slow, or missing file never blocks the local pond.
- A duckytin can be deleted from their dossier after a confirmation. That removes the person and their memories and quests from local SQLite.
- Design tokens in `src/theme/tokens.ts`. Copy lives in `src/content/strings.ts`. Ducky is only the transparent logo.

## Run

Use Node.js 22.13 or newer.

```sh
npm install
npm test
npx expo start
```

Open the project in Expo Go for SDK 58, or run `npm run ios` on a Mac. `ios/` and `android/` are not committed.

Do not run an EAS build or submit to Apple until Jimmy reviews. Sandbox purchase notes are in [RevenueCat testing](docs/REVENUECAT_TESTING.md).


## Docs

- [Vocabulary](docs/vocabulary.md) — locked terms
- [House rules](docs/house-rules.md) — product rules, never to be broken
- [Roadmap](docs/roadmap.md) — draft v2, pending Jimmy's go
- [Decisions for Jimmy](docs/decisions-for-jimmy.md) — calls reserved to Jimmy
- [RevenueCat testing](docs/REVENUECAT_TESTING.md) — key, development build, and sandbox notes
- [AGENTS.md](AGENTS.md) — binding rules for future code work
