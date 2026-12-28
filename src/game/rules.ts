/** Game numbers from the approved v6.1 spec. Copy in strings.ts reads these. */
export const featherAwards = {
  debrief: 50,
  ping: 15,
  spark: 25,
  quest: 20,
  freeSlots: 5,
  monthlySlots: 25,
  monthlyBonus: 5,
  packSlots: 5,
  starterFreezes: 2,
} as const;

/** Cumulative Feathers required to reach `level`. Level 1 is 0. Level n is 100 * n * (n - 1) / 2. */
export function levelThreshold(level: number): number {
  if (level <= 1) {
    return 0;
  }
  return (100 * level * (level - 1)) / 2;
}

export function levelForFeathers(feathers: number): number {
  const safe = Math.max(0, Math.floor(feathers));
  let level = 1;
  while (levelThreshold(level + 1) <= safe) {
    level += 1;
  }
  return level;
}

export type FeatherAward = {
  feathers: number;
  previousLevel: number;
  level: number;
  leveledUp: boolean;
  nextThreshold: number;
  remaining: number;
  progress: number;
};

export function awardFeathers(current: number, amount: number): FeatherAward {
  const previousLevel = levelForFeathers(current);
  const feathers = Math.max(0, current) + Math.max(0, amount);
  const level = levelForFeathers(feathers);
  const currentFloor = levelThreshold(level);
  const nextThreshold = levelThreshold(level + 1);
  const span = nextThreshold - currentFloor;
  const into = feathers - currentFloor;
  return {
    feathers,
    previousLevel,
    level,
    leveledUp: level > previousLevel,
    nextThreshold,
    remaining: nextThreshold - feathers,
    progress: span === 0 ? 1 : into / span,
  };
}

/** Hearts replace Nest. Thresholds are quests completed with that person. */
const HEART_QUESTS = [0, 2, 5, 9, 14] as const;

export function heartsForQuests(completed: number): number {
  const count = Math.max(0, completed);
  let hearts = 1;
  if (count >= HEART_QUESTS[1]) {
    hearts = 2;
  }
  if (count >= HEART_QUESTS[2]) {
    hearts = 3;
  }
  if (count >= HEART_QUESTS[3]) {
    hearts = 4;
  }
  if (count >= HEART_QUESTS[4]) {
    hearts = 5;
  }
  return hearts;
}

export function dayKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function daysBetween(earlier: string, later: string): number {
  const [ay, am, ad] = earlier.split('-').map(Number);
  const [by, bm, bd] = later.split('-').map(Number);
  const a = Date.UTC(ay ?? 0, (am ?? 1) - 1, ad ?? 1);
  const b = Date.UTC(by ?? 0, (bm ?? 1) - 1, bd ?? 1);
  return Math.round((b - a) / 86_400_000);
}

/** Whole months from the monthly start day. The start day itself is month 0. */
export function monthsOnMonthly(startedDay: string, today: string): number {
  const [sy, sm, sd] = startedDay.split('-').map(Number);
  const [ty, tm, td] = today.split('-').map(Number);
  let months = ((ty ?? 0) - (sy ?? 0)) * 12 + ((tm ?? 1) - (sm ?? 1));
  if ((td ?? 1) < (sd ?? 1)) {
    months -= 1;
  }
  return Math.max(0, months);
}

/** Monthly starts at 25 spots. Each later month adds 5. Tapping subscribe again does not add more. */
export function monthlyBonusSpots(startedDay: string | null, today: string): number {
  if (!startedDay) {
    return 0;
  }
  return Math.min(100, monthsOnMonthly(startedDay, today) * featherAwards.monthlyBonus);
}

export type StreakState = {
  count: number;
  freezes: number;
  lastDay: string | null;
};

/**
 * A relationship action on a new day advances the streak.
 * Missed days spend starter freezes. Rest mode is handled by the caller:
 * waking sets lastDay to today without incrementing, so a long rest does not reset the streak.
 */
export function applyStreak(state: StreakState, today: string): StreakState {
  if (state.lastDay === today) {
    return { ...state, lastDay: today };
  }
  if (!state.lastDay) {
    return { count: 1, freezes: state.freezes, lastDay: today };
  }
  const gap = daysBetween(state.lastDay, today);
  if (gap <= 0) {
    return { ...state, lastDay: today };
  }
  if (gap === 1) {
    return { count: state.count + 1, freezes: state.freezes, lastDay: today };
  }
  const missed = gap - 1;
  if (missed <= state.freezes) {
    return { count: state.count + 1, freezes: state.freezes - missed, lastDay: today };
  }
  return { count: 1, freezes: state.freezes, lastDay: today };
}

export type EntitlementState = {
  plan: 'free' | 'monthly';
  packSpots: number;
  monthlyBonuses: number;
};

export function spotLimit(state: EntitlementState): number {
  const packs = Math.max(0, state.packSpots);
  if (state.plan === 'monthly') {
    return featherAwards.monthlySlots + Math.max(0, state.monthlyBonuses) + packs;
  }
  return featherAwards.freeSlots + packs;
}

export function canAddDuckytin(used: number, state: EntitlementState): boolean {
  return used < spotLimit(state);
}

export function sortQuestsByEase<T extends { energyMinutes: number; createdAt: string }>(quests: T[]): T[] {
  return [...quests].sort((a, b) => {
    if (a.energyMinutes !== b.energyMinutes) {
      return a.energyMinutes - b.energyMinutes;
    }
    return a.createdAt.localeCompare(b.createdAt);
  });
}

/** Whole days since the last recorded reach-out. Null when none is stored. */
export function daysSinceReachOut(lastContactAt: string | null, now: number): number | null {
  if (!lastContactAt) {
    return null;
  }
  const stamp = Date.parse(lastContactAt);
  if (!Number.isFinite(stamp)) {
    return null;
  }
  return Math.max(0, Math.floor((now - stamp) / 86_400_000));
}

/** Warm count of time since the user last reached out. This is activity, not a score of the person. */
export function reachOutAgeLine(lastContactAt: string | null, now: number): string {
  const days = daysSinceReachOut(lastContactAt, now);
  if (days === null) {
    return 'No reach-out recorded yet';
  }
  if (days === 0) {
    return 'Reached out today';
  }
  if (days === 1) {
    return '1 day since you reached out';
  }
  if (days < 14) {
    return `${days} days since you reached out`;
  }
  const weeks = Math.floor(days / 7);
  return weeks === 1 ? `1 week since you reached out · ${days} days` : `${weeks} weeks since you reached out · ${days} days`;
}

export function contactLabel(lastContactAt: string | null, now: number): { label: string; drifting: boolean } {
  if (!lastContactAt) {
    return { label: 'New', drifting: false };
  }
  const elapsed = (now - Date.parse(lastContactAt)) / 86_400_000;
  if (elapsed >= 14) {
    return { label: 'Drifting', drifting: true };
  }
  if (elapsed >= 3) {
    return { label: 'Cozy', drifting: false };
  }
  return { label: 'Warm & fresh', drifting: false };
}

export function knownDays(createdAt: string, now: number): number {
  const elapsed = (now - Date.parse(createdAt)) / 86_400_000;
  return Math.max(0, Math.floor(elapsed));
}
