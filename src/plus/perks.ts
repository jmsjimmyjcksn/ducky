import { applyStreak, daysBetween, type StreakState } from '../game/rules';
import { REWARDS, type RewardItem } from '../rewards/catalog';

export const PLUS_SHIELDS_PER_MONTH = 2;
export const PLUS_FEATHER_MULTIPLIER = 2;

export function isPlusPlan(plan: string | null | undefined): boolean {
  return plan === 'monthly';
}

export function monthKey(day: string): string {
  return day.slice(0, 7);
}

export function plusFeatherAward(base: number, isPlus: boolean): number {
  const safe = Math.max(0, Math.floor(base));
  return isPlus ? safe * PLUS_FEATHER_MULTIPLIER : safe;
}

export function refillPlusShields(
  shields: number,
  filledMonth: string | null,
  today: string,
  isPlus: boolean,
): { shields: number; month: string | null; refilled: boolean } {
  const month = monthKey(today);
  if (!isPlus) {
    return { shields: Math.max(0, shields), month: filledMonth, refilled: false };
  }
  if (filledMonth === month) {
    return { shields: Math.max(0, Math.min(PLUS_SHIELDS_PER_MONTH, shields)), month, refilled: false };
  }
  return { shields: PLUS_SHIELDS_PER_MONTH, month, refilled: true };
}

export type ShieldedStreak = StreakState & {
  shields: number;
  shieldsUsed: number;
  notice: string | null;
};

export function applyStreakWithShields(
  state: StreakState,
  shields: number,
  today: string,
  isPlus: boolean,
): ShieldedStreak {
  const safeShields = Math.max(0, shields);
  if (!state.lastDay || state.lastDay === today) {
    const next = applyStreak(state, today);
    return { ...next, shields: safeShields, shieldsUsed: 0, notice: null };
  }
  const gapDays = daysBetween(state.lastDay, today);
  if (gapDays <= 1) {
    const next = applyStreak(state, today);
    return { ...next, shields: safeShields, shieldsUsed: 0, notice: null };
  }
  const missed = gapDays - 1;
  const usable = isPlus ? Math.min(missed, safeShields) : 0;
  const leftover = missed - usable;
  if (leftover <= state.freezes) {
    return {
      count: state.count + 1,
      freezes: state.freezes - leftover,
      lastDay: today,
      shields: safeShields - usable,
      shieldsUsed: usable,
      notice: usable > 0 ? 'A Streak Shield kept your streak warm. No rush.' : null,
    };
  }
  return {
    count: 1,
    freezes: state.freezes,
    lastDay: today,
    shields: safeShields - usable,
    shieldsUsed: usable,
    notice: usable > 0 ? 'A Streak Shield helped, and your streak starts a new warm day.' : null,
  };
}

export function canUnlockReward(item: RewardItem, isPlus: boolean, owned: string[]): boolean {
  if (owned.includes(item.id)) {
    return true;
  }
  if (item.plusOnly && !isPlus) {
    return false;
  }
  return true;
}

export function keepOwnedOnLapse(owned: string[]): string[] {
  return [...owned];
}

export function nextPlusDrop(owned: string[]): RewardItem | null {
  return REWARDS.find((item) => item.plusOnly && !owned.includes(item.id)) ?? null;
}

export function monthlyPlusDrop(
  owned: string[],
  today: string,
  lastDropMonth: string | null,
  isPlus: boolean,
): { item: RewardItem | null; month: string | null } {
  const month = monthKey(today);
  if (!isPlus || lastDropMonth === month) {
    return { item: null, month: lastDropMonth };
  }
  return { item: nextPlusDrop(owned), month };
}

export const PLUS_PERKS = [
  '25 Flocktin spots right away (+5/mo after)',
  'Talking to Ducky stays free. Plus adds spots.',
  '2× Feathers on quests & debriefs',
  '2 Streak Shields every month',
  '2 mystery box opens each day',
] as const;
