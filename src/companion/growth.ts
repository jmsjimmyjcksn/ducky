/**
 * Five growth stages from the Dec 26 handoff.
 * Thresholds are Jimmy's call and are not set. The placeholder stage stays
 * Young Ducky, the current logo stage, until those numbers exist.
 */

export const GROWTH_STAGES = [
  { stage: 1, name: 'Hatchling', world: 'Bare tiny pond' },
  { stage: 2, name: 'Baby duckling', world: 'The pond is still small' },
  { stage: 3, name: 'Young Ducky', world: 'The current logo stage' },
  { stage: 4, name: 'Teen', world: 'String lights begin' },
  { stage: 5, name: 'Full-grown adult', world: 'Rich pond, duck house, dock' },
] as const;

export type GrowthStage = (typeof GROWTH_STAGES)[number]['stage'];

/** Not decided. Do not invent quest or postcard counts. */
export const GROWTH_THRESHOLDS = null;

/** Placeholder until Jimmy sets thresholds. Young Ducky is the logo stage. */
export const PLACEHOLDER_GROWTH_STAGE: GrowthStage = 3;

export function growthStageName(stage: number): string {
  return GROWTH_STAGES.find((item) => item.stage === stage)?.name ?? GROWTH_STAGES[2].name;
}

export function clampGrowthStage(stage: number | null | undefined): GrowthStage {
  if (stage === 1 || stage === 2 || stage === 3 || stage === 4 || stage === 5) {
    return stage;
  }
  return PLACEHOLDER_GROWTH_STAGE;
}

/**
 * The stored stage is the source of truth. Thresholds are unset, so the
 * stage does not advance on its own. Missing or invalid storage stays
 * at the Young Ducky placeholder.
 */
export function currentGrowthStage(stored?: number | null): GrowthStage {
  if (stored == null) {
    return PLACEHOLDER_GROWTH_STAGE;
  }
  return clampGrowthStage(stored);
}

/** Growth stays put until Jimmy sets the quest and postcard counts. */
export function nextGrowthStage(stored: number | null | undefined): GrowthStage {
  return currentGrowthStage(stored);
}

export function nextWorldChange(stage: GrowthStage): string {
  if (stage >= 5) {
    return 'The pond home is fully grown.';
  }
  const next = GROWTH_STAGES.find((item) => item.stage === stage + 1);
  return next ? `Next in the world: ${next.world}.` : 'The pond home is fully grown.';
}

export function canWearHat(stage: GrowthStage): boolean {
  return stage !== 1;
}
