# RevenueCat sandbox testing

This note is for a later iPhone sandbox pass. Do not run an EAS build or submit to Apple until Jimmy reviews and says go.

## What the app expects

- iOS bundle identifier: `com.ducktin.app`
- Public SDK key: `EXPO_PUBLIC_REVENUECAT_IOS_KEY`
- Entitlement: `plus` (Ducktin Monthly, 25 spots + 5/mo)
- Offering: `default`
- Products on that offering:
  - Monthly subscription product `MTM_SUB`, package `$rc_monthly`, $4.99/mo, unlocks `plus`, no free trial
  - Repeatable consumable pack product `DUCKTIN_SPOTS_5`, package `$rc_custom_spots_pack`, $2.99, +5 spots
- Restore Purchases stays on Settings and the Subscription screen
- The Debrief stays free
- A lapsed subscription never deletes people, memories, or other local data
- `flags.freeTrial` stays `false`

Web, Expo Go, a missing native module, or an empty key all keep the mocked store. Those builds do not contact RevenueCat.

This repo stays on RevenueCat React Native SDK 11 (`react-native-purchases@^11.1.1`). Expo SDK 58 still defaults iOS installs to CocoaPods, and SDK 12 expects Swift Package Manager.

## Set the public key

1. Copy `.env.example` to `.env`.
2. Set `EXPO_PUBLIC_REVENUECAT_IOS_KEY` to the public iOS SDK key from the RevenueCat dashboard. It usually starts with `appl_`.
3. Do not commit `.env`. The key is public, but it still belongs in local or EAS environment config.

For an EAS development build, put the same variable on the Expo project's environment for the `development` profile. `EXPO_PUBLIC_` values are inlined into the JavaScript bundle.

## Dashboard checklist

1. Create or open the RevenueCat project for Ducktin.
2. Add the iOS app with bundle identifier `com.ducktin.app`.
3. Create entitlement `plus`.
4. Attach the monthly App Store product `MTM_SUB` to `plus`.
5. Create offering `default` and mark it current.
6. Attach package `$rc_monthly` (`MTM_SUB`) and package `$rc_custom_spots_pack` (`DUCKTIN_SPOTS_5`) to `default`.

If those products are not attached yet, the spots screen shows a friendly error and does not crash.

## Development build, after Jimmy approves

`eas.json` already has:

- `development`: `developmentClient: true`, `distribution: "internal"`
- `preview`: internal distribution
- `production`: store build, empty of credentials

`expo-dev-client` is installed. A development build is required for real StoreKit purchases. Expo Go cannot run them.

When Jimmy says go, the device build command is:

```sh
npx eas-cli@latest build --profile development --platform ios
```

Do not run that command from this change. Do not run `eas submit`.

Install the finished development build on a physical iPhone. Simulator builds cannot complete App Store sandbox purchases.

## Sandbox tester on iPhone

1. In App Store Connect, create a Sandbox Apple ID.
2. On the iPhone, sign out of the production Media & Purchases account if needed. Sandbox sign-in happens when the purchase sheet appears.
3. Open the development build, add people until spots are full, and buy Monthly or the +5 pack.
4. Confirm the Apple sandbox sheet, not a real charge.
5. Use Restore Purchases and confirm the monthly plan returns.
6. Confirm Debrief still opens with no paywall.
7. Let the sandbox subscription expire and confirm saved people are still there.

Apple sandbox subscriptions renew quickly. That is expected.
