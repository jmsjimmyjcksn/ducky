/**
 * Jimmy has not locked these. Flip a value here; the screens read this object.
 * Seasonal items and social features are not built.
 */
export const funConfig = {
  /** Pond decorations unlock as lifetime Feathers pass milestones. The other choice is spending Feathers. */
  pondDecor: 'milestones' as 'milestones' | 'feathers',
  /** One boost only. Magnet follows a Debrief. Spark would follow the Daily Spark. */
  boost: 'magnet' as 'magnet' | 'spark',
  /** The pond scene sits at the top of the Ducky tab. */
  pondHome: 'ducky' as const,
} as const;
