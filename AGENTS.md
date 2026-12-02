# AGENTS.md

Binding rules for anyone writing code in this repository.

The P0 skeleton lives in this repository. There was no earlier app to bring over. Ducktin starts from scratch here. Product rules that code must keep are in [docs/house-rules.md](docs/house-rules.md). Locked terms are in [docs/vocabulary.md](docs/vocabulary.md). Calls reserved to Jimmy are in [docs/decisions-for-jimmy.md](docs/decisions-for-jimmy.md). Do not add product features, a backend, analytics, or AI calls unless Jimmy says go. Do not publish or submit to Apple without his review.

## Expo

Expo changes every SDK release. Never trust memory for Expo APIs.

1. Check the `expo` version in `package.json`.
2. Read the versioned docs at `https://docs.expo.dev/versions/v<major>.0.0/`.
3. Use `https://docs.expo.dev/llms.txt` as the index.

Install packages only with `npx expo install <package>`.

## App shape

- Navigation is Expo Router only. Routes live in `src/app/`.
- No `ios/` or `android/` directories. The project uses Continuous Native Generation. Configure the native projects in `app.json` and config plugins.
- Libraries with native code need a development build, not Expo Go.
- Builds and submission go through EAS: `npx eas-cli@latest`.

## Data and privacy

Local-first SQLite via `expo-sqlite`. No backend. No analytics SDKs.

## Done means verified

Never fabricate progress. Report only verified states.

Before declaring any task done, run `npx expo lint` and `npx tsc --noEmit`. A task is done only when lint and typecheck pass and the behavior is demonstrated.

## v1 P0 skeleton

The skeleton in this repository is the start of the app: Expo Router, tab placeholders, an empty local SQLite module, and design tokens in `src/theme/tokens.ts`. There is no onboarding and no database schema yet.

Jimmy set this palette on 2026-12-01. It replaces the earlier navy and gold look. Text on yellow, deeper yellow, or beak is near-black. White text is not used on yellow. Drifting stays soft amber.

| Token | Value | Role |
| --- | --- | --- |
| background | `#FFFFFF` | Screen background |
| surface | `#FFF9E6` | Warm off-white cards |
| yellow | `#F7DB56` | Primary duck yellow |
| yellowDeep | `#E4B948` | Pressed and shaded yellow |
| beak | `#ED8E3E` | Accents and warnings |
| text | `#0D0000` | Near-black text, including text on yellow |
| textSecondary | `#5A5240` | Secondary text |
| blue | `#387FF5` | Links and small highlights |
| softAmber | `#E8A13A` | Drifting |

Fonts: Anton, Archivo Bold, Inter.
