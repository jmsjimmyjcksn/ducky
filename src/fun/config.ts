/**
 * Jimmy's proposed defaults. Flip a value here; the screens read this file.
 */

/**
 * Tab labels from the Dec 28 sticker mockups: Morning and Ducky.
 * Catch is a screen reached from Ducky home, not a tab.
 */
export const TAB_LABELS = {
  home: 'Morning',
  pond: 'Pond',
  quests: 'Quests',
  debrief: 'Debrief',
  catch: 'Catch',
  ducky: 'Ducky',
  memories: 'Memories',
} as const;

export const funConfig = {
  /** Spend earned Feathers on decorations. The other value is 'milestones', which unlocks them as lifetime Feathers grow. */
  pondDecor: 'feathers' as 'feathers' | 'milestones',
  /** One boost only. Magnet follows a Debrief. Spark would follow the Daily Spark. */
  boost: 'magnet' as 'magnet' | 'spark',
  /** The pond scene sits at the top of the Ducky tab. */
  pondHome: 'ducky' as const,
  /** Share card is on. 'off' hides it. Friends and leagues are not built. */
  social: 'share_card' as 'share_card' | 'off',
  /** Seasons are off until Jimmy turns them on. */
  seasonsEnabled: false,
  /** Items earned in a season stay. They are not taken away when a season ends. */
  seasonalItemsPermanent: true,
  /** TODO: Jimmy has not set how many days a season lasts. */
  seasonLengthDays: null as number | null,
} as const;

export const SOCIAL_MODE = funConfig.social;
export const SEASONS_ENABLED = funConfig.seasonsEnabled;
export const SEASONAL_ITEMS_PERMANENT = funConfig.seasonalItemsPermanent;
