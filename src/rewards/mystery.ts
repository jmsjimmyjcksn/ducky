import { dayKey } from '../game/rules';
import { POND_DECOR } from '../fun/rules';
import { REWARDS, rewardById, type RewardItem } from './catalog';

/**
 * Mystery box roll.
 * One open a day, 50 Feathers, refresh at 9 AM.
 * Odds favor a keepable outfit or pond piece most days, with feathers as a
 * consolation and rare as a chase. After 9 opens without a rare, the next
 * open is rare. A won wearable or pond item is owned and is not auto-worn.
 * Paid reloads stay out of this build.
 */
export const MYSTERY_BOX_COST = 50;
export const MYSTERY_DAILY_OPENS = 1;
export const MYSTERY_PLUS_DAILY_OPENS = 2;
export const MYSTERY_REFRESH_HOUR = 9;
export const MYSTERY_FEATHER_BUNDLE = 20;
export const MYSTERY_DUPLICATE_FEATHERS = 15;
export const MYSTERY_RARE_FEATHERS = 80;
export const MYSTERY_RARE_PITY = 10;

export const MYSTERY_BOX_ODDS = {
  outfit: 46,
  pond: 28,
  feathers: 18,
  rare: 8,
} as const;

export type MysteryKind = keyof typeof MYSTERY_BOX_ODDS;

export type MysteryPrize = {
  kind: MysteryKind;
  title: string;
  rarity: 'Common' | 'Rare' | 'Feathers';
  rewardId: string | null;
  decorId: string | null;
  feathers: number;
  duplicate: boolean;
  /** Duplicate outfits wait for a choice: stack the extra, or take 15 Feathers. */
  choice: 'stack' | 'feathers' | null;
};

export function mysteryBoxReady(): boolean {
  return true;
}

/** The mystery day turns over at 9 AM, not at midnight. */
export function mysteryDayKey(date: Date): string {
  const shifted = new Date(date.getTime() - MYSTERY_REFRESH_HOUR * 60 * 60 * 1000);
  return dayKey(shifted);
}

export function dailyMysteryOpens(isPlus: boolean): number {
  return isPlus ? MYSTERY_PLUS_DAILY_OPENS : MYSTERY_DAILY_OPENS;
}

export function opensLeft(used: number, bonus: number, isPlus = false): number {
  return Math.max(0, dailyMysteryOpens(isPlus) + Math.max(0, bonus) - Math.max(0, used));
}

export function pickMysteryKind(roll: number): MysteryKind {
  const ticket = Math.min(99, Math.max(0, Math.floor(roll * 100)));
  if (ticket < MYSTERY_BOX_ODDS.outfit) {
    return 'outfit';
  }
  if (ticket < MYSTERY_BOX_ODDS.outfit + MYSTERY_BOX_ODDS.pond) {
    return 'pond';
  }
  if (ticket < MYSTERY_BOX_ODDS.outfit + MYSTERY_BOX_ODDS.pond + MYSTERY_BOX_ODDS.feathers) {
    return 'feathers';
  }
  return 'rare';
}

function pickIndex(length: number, roll: number): number {
  if (length <= 0) {
    return 0;
  }
  return Math.min(length - 1, Math.floor(Math.max(0, roll) * length));
}

function outfitPool(isPlus: boolean): RewardItem[] {
  return REWARDS.filter((item) => item.category !== 'Backgrounds' && item.rarity === 'Common' && (!item.plusOnly || isPlus));
}

function rarePool(isPlus: boolean): RewardItem[] {
  return REWARDS.filter((item) => (item.rarity === 'Rare' || item.rarity === 'Epic') && (!item.plusOnly || isPlus));
}

function pondRewards(isPlus: boolean): RewardItem[] {
  return REWARDS.filter((item) => item.category === 'Backgrounds' && item.rarity !== 'Epic' && (!item.plusOnly || isPlus));
}

function featherPrize(duplicate: boolean): MysteryPrize {
  return {
    kind: 'feathers',
    title: duplicate ? `${MYSTERY_DUPLICATE_FEATHERS} Feathers` : `${MYSTERY_FEATHER_BUNDLE} Feathers`,
    rarity: 'Feathers',
    rewardId: null,
    decorId: null,
    feathers: duplicate ? MYSTERY_DUPLICATE_FEATHERS : MYSTERY_FEATHER_BUNDLE,
    duplicate,
    choice: duplicate ? 'feathers' : null,
  };
}

function rareJackpot(): MysteryPrize {
  return {
    kind: 'rare',
    title: `${MYSTERY_RARE_FEATHERS} Feathers`,
    rarity: 'Rare',
    rewardId: null,
    decorId: null,
    feathers: MYSTERY_RARE_FEATHERS,
    duplicate: false,
    choice: null,
  };
}

function duplicateOutfit(item: RewardItem, kind: MysteryKind): MysteryPrize {
  return {
    kind,
    title: item.name,
    rarity: item.rarity === 'Common' ? 'Common' : 'Rare',
    rewardId: item.id,
    decorId: null,
    feathers: 0,
    duplicate: true,
    choice: null,
  };
}

export function rollMysteryPrize(input: {
  kindRoll: number;
  itemRoll: number;
  ownedRewards: string[];
  ownedDecor: string[];
  isPlus: boolean;
  dry?: number;
}): MysteryPrize {
  const kind = (input.dry ?? 0) >= MYSTERY_RARE_PITY - 1 ? 'rare' : pickMysteryKind(input.kindRoll);
  if (kind === 'feathers') {
    return featherPrize(false);
  }
  if (kind === 'pond') {
    const backgrounds = pondRewards(input.isPlus);
    const decor = POND_DECOR.map((item) => ({ id: item.id, name: item.name }));
    const poolSize = backgrounds.length + decor.length;
    if (poolSize === 0) {
      return featherPrize(false);
    }
    const index = pickIndex(poolSize, input.itemRoll);
    if (index < backgrounds.length) {
      const item = backgrounds[index]!;
      if (input.ownedRewards.includes(item.id)) {
        return { ...featherPrize(true), kind: 'pond' };
      }
      return {
        kind: 'pond',
        title: item.name,
        rarity: item.rarity === 'Rare' ? 'Rare' : 'Common',
        rewardId: item.id,
        decorId: null,
        feathers: 0,
        duplicate: false,
        choice: null,
      };
    }
    const item = decor[index - backgrounds.length]!;
    if (input.ownedDecor.includes(item.id)) {
      return { ...featherPrize(true), kind: 'pond' };
    }
    return {
      kind: 'pond',
      title: item.name,
      rarity: 'Common',
      rewardId: null,
      decorId: item.id,
      feathers: 0,
      duplicate: false,
      choice: null,
    };
  }
  const pool = kind === 'rare' ? rarePool(input.isPlus) : outfitPool(input.isPlus);
  if (pool.length === 0) {
    return kind === 'rare' ? rareJackpot() : featherPrize(false);
  }
  const item = pool[pickIndex(pool.length, input.itemRoll)]!;
  if (input.ownedRewards.includes(item.id)) {
    return duplicateOutfit(item, kind);
  }
  return {
    kind,
    title: item.name,
    rarity: item.rarity === 'Common' ? 'Common' : 'Rare',
    rewardId: item.id,
    decorId: null,
    feathers: 0,
    duplicate: false,
    choice: null,
  };
}

export function prizeLabel(prize: MysteryPrize): string {
  if (prize.duplicate && prize.choice === 'feathers') {
    return `${MYSTERY_DUPLICATE_FEATHERS} Feathers`;
  }
  if (prize.duplicate && prize.choice === 'stack') {
    return `${prize.title}, stacked`;
  }
  if (prize.duplicate && prize.rewardId) {
    return prize.title;
  }
  if (prize.rewardId) {
    return rewardById(prize.rewardId)?.name ?? prize.title;
  }
  return prize.title;
}
