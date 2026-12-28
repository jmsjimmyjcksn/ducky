/**
 * Mystery box cost and odds are Jimmy's call. This placeholder does not
 * spend Feathers or roll a prize.
 */
export const MYSTERY_BOX_COST = null;
export const MYSTERY_BOX_ODDS = null;

export function mysteryBoxReady(): boolean {
  return MYSTERY_BOX_COST !== null && MYSTERY_BOX_ODDS !== null;
}
