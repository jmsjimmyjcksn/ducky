/** RevenueCat entitlement that unlocks Ducktin Monthly (25 spots + 5/mo). */
export const PLUS_ENTITLEMENT = 'plus';

/** Current offering identifier in the RevenueCat dashboard. */
export const DEFAULT_OFFERING = 'default';

/**
 * Public iOS SDK key. Expo inlines only a static `process.env.EXPO_PUBLIC_*` read.
 * An empty value keeps the mocked store.
 */
export function readRevenueCatIosKey(): string {
  const value = process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY;
  return typeof value === 'string' ? value.trim() : '';
}
