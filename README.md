# Ducktin

Ducktin (formerly NPCs) is an iOS app, built with Expo, React Native, and TypeScript, that turns real-life connections into a game of collecting what you remember. Jimmy Jackson owns it.

The user is the Head Duck. The whole set of saved people is their Flocktin. Each person is a duckytin with a collectible card. The companion Ducktin — a yellow cartoon duck, rules-based and on-device, with no chat AI — guides the user from information captured in debriefs.

## Promise

Save a person in under 30 seconds, talk for 30 seconds after you see them, and Ducktin turns it into Feathers on their card and Quests that keep the connection alive.

## Core loop

1. Add a person fast, from contacts, a photo, or a business-card scan.
2. After seeing them, a voice Debrief of about 30 seconds.
3. AI extracts confirmable Feathers (lore chips) plus one draft Quest.
4. The user confirms. Nothing saves without confirmation.
5. Quests keep the connection alive.
6. Breadcrumb XP and Nest rise.

## Audience

Adults with ADHD or social awkwardness who want to keep friendships. The launch channel is Jimmy's networker and founder audience.

Ducktin is not a CRM. It does not use sales or pipeline language.

## Status

The P0 skeleton is in this repository for Jimmy's review. It is not published and not submitted to Apple. The [roadmap](docs/roadmap.md) is still a draft. Do not build product features from it until Jimmy says go.

The iOS bundle identifier `com.jimmy.ducktin` is a placeholder. Jimmy has not confirmed it. The Android package uses the same unconfirmed id so Continuous Native Generation does not invent a second one.

On 2026-12-01 Jimmy replaced the navy and gold look with a white and yellow palette taken from the logo. The logo is `assets/images/ducktin-logo.jpg`. The app icon and splash are generated from it. Screen background and splash are white. Tokens are in `src/theme/tokens.ts` and [house rules](docs/house-rules.md).

## Skeleton

- Tabs, in locked vocabulary only: Flocktin, Quests, Debrief, Ducktin. Each screen is a placeholder.
- Design tokens in `src/theme/tokens.ts`: white, warm off-white, duck yellow, deeper yellow, beak orange, near-black text, secondary text, logo blue, and soft amber for Drifting. Fonts are Anton, Archivo Bold, and Inter. Text on yellow is near-black.
- Local SQLite via `expo-sqlite`. `src/db/database.ts` opens `ducktin.db` on iOS and Android and creates no tables. The web bundle does not open a database.
- No backend, no analytics, and no AI calls.

## Run

Use Node.js 22.13 or newer.

```sh
npm install
npx expo start
```

Open the project in Expo Go for SDK 58, or run `npm run ios` on a Mac. `ios/` and `android/` are not committed. Continuous Native Generation creates them at prebuild time.

This skeleton's native modules (`expo-sqlite`, `expo-font`, `expo-system-ui`) are included in Expo Go. A library Expo Go does not include needs a development build. Do not run an EAS build or submit to Apple from this branch.

## Docs

- [Vocabulary](docs/vocabulary.md) — locked terms
- [House rules](docs/house-rules.md) — product rules, never to be broken
- [Roadmap](docs/roadmap.md) — draft v2, pending Jimmy's go
- [Decisions for Jimmy](docs/decisions-for-jimmy.md) — calls reserved to Jimmy
- [AGENTS.md](AGENTS.md) — binding rules for future code work
