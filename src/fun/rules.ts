/** Feather Magnet lasts one hour. It is earned by a Debrief, never bought. */
export const MAGNET_MS = 60 * 60 * 1000;

export const CHEST_QUESTS = 3;
export const CHEST_FEATHERS = 30;

export const STREAK_GLOWS = [7, 30, 100] as const;

export const POND_DECOR = [
  { id: 'lily', name: 'Lily pad', at: 100 },
  { id: 'lotus', name: 'Lotus', at: 300 },
  { id: 'reeds', name: 'Reeds', at: 600 },
  { id: 'lantern', name: 'Lantern', at: 1000 },
] as const;

export function magnetUntil(fromMs: number): string {
  return new Date(fromMs + MAGNET_MS).toISOString();
}

export function magnetActive(until: string | null, nowMs: number): boolean {
  if (!until) {
    return false;
  }
  const ends = Date.parse(until);
  return Number.isFinite(ends) && ends > nowMs;
}

export function magnetMinutesLeft(until: string | null, nowMs: number): number {
  if (!magnetActive(until, nowMs) || !until) {
    return 0;
  }
  return Math.max(1, Math.ceil((Date.parse(until) - nowMs) / 60_000));
}

/** Doubles an award only while the chosen boost is running. */
export function boostedAmount(base: number, active: boolean): number {
  const safe = Math.max(0, Math.floor(base));
  return active ? safe * 2 : safe;
}

export function noteQuestToday(done: number, day: string | null, today: string): { done: number; day: string } {
  const next = day === today ? done + 1 : 1;
  return { done: next, day: today };
}

export function chestReady(doneToday: number, claimedDay: string | null, today: string): boolean {
  return doneToday >= CHEST_QUESTS && claimedDay !== today;
}

export function streakGlow(count: number): (typeof STREAK_GLOWS)[number] | null {
  const safe = Math.max(0, Math.floor(count));
  let found: (typeof STREAK_GLOWS)[number] | null = null;
  for (const mark of STREAK_GLOWS) {
    if (safe >= mark) {
      found = mark;
    }
  }
  return found;
}

export function streakJustReached(before: number, after: number): (typeof STREAK_GLOWS)[number] | null {
  const previous = streakGlow(before);
  const next = streakGlow(after);
  if (next == null || next === previous) {
    return null;
  }
  return next;
}

export function decorUnlocked(lifetimeFeathers: number): (typeof POND_DECOR)[number][] {
  const feathers = Math.max(0, lifetimeFeathers);
  return POND_DECOR.filter((item) => feathers >= item.at);
}

export function decorCost(id: (typeof POND_DECOR)[number]['id']): number {
  return POND_DECOR.find((item) => item.id === id)?.at ?? 0;
}

/** Spend earned Feathers. The balance never goes below zero. */
export function trySpendFeathers(balance: number, cost: number): { ok: true; feathers: number } | { ok: false; shortfall: number } {
  const safe = Math.max(0, Math.floor(balance));
  const price = Math.max(0, Math.floor(cost));
  if (safe < price) {
    return { ok: false, shortfall: price - safe };
  }
  return { ok: true, feathers: safe - price };
}
