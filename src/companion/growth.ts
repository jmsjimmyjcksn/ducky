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

/** Reach-outs that grow a pond duckytin. These count connection activity, not the person. */
export const DUCKYTIN_STAGE_REACH_OUTS = [0, 1, 3, 6, 10] as const;

export function duckytinStageFromReachOuts(reachOutCount: number | null | undefined): GrowthStage {
  const count = Math.max(0, Math.floor(reachOutCount ?? 0));
  if (count >= 10) {
    return 5;
  }
  if (count >= 6) {
    return 4;
  }
  if (count >= 3) {
    return 3;
  }
  if (count >= 1) {
    return 2;
  }
  return 1;
}
