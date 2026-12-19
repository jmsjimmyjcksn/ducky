/** RevenueCat entitlement that unlocks Ducktin Monthly (25 spots + 5/mo). */
export const PLUS_ENTITLEMENT = 'plus';

/** Current offering identifier in the RevenueCat dashboard. */
export const DEFAULT_OFFERING = 'default';

/** App Store subscription product. $4.99/mo, unlocks `plus`, no free trial. */
export const MONTHLY_PRODUCT_ID = 'MTM_SUB';

/** RevenueCat package for the monthly plan on the default offering. */
export const MONTHLY_PACKAGE_ID = '$rc_monthly';

/** App Store consumable. $2.99, +5 spots, repeatable. */
export const PACK_PRODUCT_ID = 'DUCKTIN_SPOTS_5';

/** RevenueCat package for the +5 spots pack on the default offering. */
export const PACK_PACKAGE_ID = '$rc_custom_spots_pack';

/**
 * Public iOS SDK key. Expo inlines only a static `process.env.EXPO_PUBLIC_*` read.
 * An empty value keeps the mocked store.
 */
export function readRevenueCatIosKey(): string {
  const value = process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY;
  return typeof value === 'string' ? value.trim() : '';
}
