/**
 * Mystery box cost and odds are Jimmy's call. This placeholder does not
 * spend Feathers or roll a prize.
 */
export const MYSTERY_BOX_COST = null;
export const MYSTERY_BOX_ODDS = null;

export function mysteryBoxReady(): boolean {
  return MYSTERY_BOX_COST !== null && MYSTERY_BOX_ODDS !== null;
}

export function openMysteryBox(feathers: number): { ok: false; feathers: number; reason: string } {
  void feathers;
  return {
    ok: false,
    feathers,
    reason: 'Cost and odds are not set yet, so this box does not open and does not spend Feathers.',
  };
}
