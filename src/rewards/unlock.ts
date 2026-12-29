import {
  DEFAULT_LOOK,
  REWARDS,
  STARTER_REWARD_IDS,
  categorySlot,
  rewardById,
  type EquippedLook,
  type RewardItem,
  type UnlockTrigger,
} from './catalog';

export type RewardProgress = {
  questsCompleted: number;
  questRun: number;
  streakCount: number;
};

export function triggerMet(trigger: UnlockTrigger, progress: RewardProgress): boolean {
  if (trigger.kind === 'starter') {
    return true;
  }
  if (trigger.kind === 'quests') {
    return progress.questsCompleted >= trigger.count;
  }
  if (trigger.kind === 'questRun') {
    return progress.questRun >= trigger.count;
  }
  return progress.streakCount >= trigger.days;
}

export function starterUnlocked(): string[] {
  return [...STARTER_REWARD_IDS];
}

export function newlyUnlocked(progress: RewardProgress, owned: string[], isPlus = false): RewardItem[] {
  void progress;
  void owned;
  void isPlus;
  return [];
}

export function mergeUnlocked(owned: string[], earned: RewardItem[]): string[] {
  const next = new Set(owned);
  for (const id of STARTER_REWARD_IDS) {
    next.add(id);
  }
  for (const item of earned) {
    next.add(item.id);
  }
  return [...next];
}

export function nextQuestReward(questsCompleted: number, owned: string[], isPlus = false): RewardItem | null {
  const have = new Set(owned);
  const upcoming = REWARDS.filter((item) => item.trigger.kind === 'quests' && !have.has(item.id) && (!item.plusOnly || isPlus)).sort((a, b) => {
    const left = a.trigger.kind === 'quests' ? a.trigger.count : 0;
    const right = b.trigger.kind === 'quests' ? b.trigger.count : 0;
    return left - right;
  });
  return upcoming[0] ?? REWARDS.find((item) => item.trigger.kind === 'quests' && item.trigger.count > questsCompleted && (!item.plusOnly || isPlus)) ?? null;
}

export function questRewardProgress(questsCompleted: number, owned: string[], isPlus = false): { done: number; goal: number; label: string } {
  const next = nextQuestReward(questsCompleted, owned, isPlus);
  if (!next || next.trigger.kind !== 'quests') {
    return { done: questsCompleted, goal: Math.max(questsCompleted, 1), label: 'Closet complete' };
  }
  return {
    done: Math.min(questsCompleted, next.trigger.count),
    goal: next.trigger.count,
    label: next.trigger.count === 1 ? '1 quest unlocks a gift' : `${next.trigger.count} quests unlock ${next.name}`,
  };
}

export function equipItem(look: EquippedLook, id: string, owned: string[]): EquippedLook {
  const item = rewardById(id);
  if (!item || !owned.includes(id)) {
    return look;
  }
  const slot = categorySlot(item.category);
  if (slot === 'background') {
    return { ...look, background: id };
  }
  if (look[slot] === id) {
    return { ...look, [slot]: null };
  }
  return { ...look, [slot]: id };
}

type LegacyLook = Partial<EquippedLook> & {
  hat?: string | null;
  accessory?: string | null;
  shoes?: string | null;
  wings?: string | null;
};

function slotForLegacyAccessory(id: string | null | undefined): keyof EquippedLook | null {
  if (!id) {
    return null;
  }
  const item = rewardById(id);
  if (!item || item.category === 'Backgrounds') {
    return null;
  }
  return categorySlot(item.category);
}

export function sanitizeLook(look: LegacyLook | null | undefined, owned: string[]): EquippedLook {
  const source = look ?? {};
  const migrated: EquippedLook = {
    ...DEFAULT_LOOK,
    head: source.head ?? source.hat ?? null,
    neck: source.neck ?? null,
    face: source.face ?? null,
    chest: source.chest ?? null,
    feet: source.feet ?? source.shoes ?? null,
    wing: source.wing ?? source.wings ?? null,
    background: source.background ?? DEFAULT_LOOK.background,
  };
  const legacySlot = slotForLegacyAccessory(source.accessory);
  if (legacySlot && legacySlot !== 'background' && !migrated[legacySlot]) {
    migrated[legacySlot] = source.accessory ?? null;
  }
  const keep = (id: string | null) => (id && owned.includes(id) ? id : null);
  return {
    head: keep(migrated.head),
    neck: keep(migrated.neck),
    face: keep(migrated.face),
    chest: keep(migrated.chest),
    feet: keep(migrated.feet),
    wing: keep(migrated.wing),
    background: owned.includes(migrated.background) ? migrated.background : 'quiet-white',
  };
}

export function unequipSlot(look: EquippedLook, slot: keyof EquippedLook): EquippedLook {
  if (slot === 'background') {
    return { ...look, background: 'quiet-white' };
  }
  return { ...look, [slot]: null };
}

export function equippedSummary(look: EquippedLook): string {
  const names = [look.head, look.neck, look.face, look.chest, look.feet, look.wing, look.background]
    .map((id) => (id ? rewardById(id)?.name : null))
    .filter((name): name is string => Boolean(name));
  return names.length > 0 ? names.join(' · ') : 'Just Ducky';
}
