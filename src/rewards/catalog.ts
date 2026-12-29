export const REWARD_CATEGORIES = ['Head', 'Neck', 'Face', 'Chest', 'Feet', 'Wing', 'Backgrounds'] as const;

export type RewardCategory = (typeof REWARD_CATEGORIES)[number];
export type RewardRarity = 'Common' | 'Rare' | 'Epic';

export type UnlockTrigger =
  | { kind: 'starter' }
  | { kind: 'quests'; count: number }
  | { kind: 'questRun'; count: number }
  | { kind: 'streak'; days: number };

export type RewardItem = {
  id: string;
  name: string;
  category: RewardCategory;
  rarity: RewardRarity;
  trigger: UnlockTrigger;
  featherCost: number;
  plusOnly?: boolean;
};

/** Plain background only. Ducky starts with nothing worn. */
export const STARTER_REWARD_IDS = ['quiet-white'] as const;

export const FEATHER_PRICE = {
  Common: 40,
  Rare: 120,
  Epic: 250,
} as const;

export const REWARDS: RewardItem[] = [
  { id: 'cozy-beanie', name: 'Cozy Beanie', category: 'Head', rarity: 'Common', trigger: { kind: 'starter' }, featherCost: FEATHER_PRICE.Common },
  { id: 'explorer-cap', name: 'Explorer Cap', category: 'Head', rarity: 'Common', trigger: { kind: 'quests', count: 1 }, featherCost: FEATHER_PRICE.Common },
  { id: 'bucket-hat', name: 'Bucket Hat', category: 'Head', rarity: 'Common', trigger: { kind: 'quests', count: 3 }, featherCost: FEATHER_PRICE.Common },
  { id: 'sunny-crown', name: 'Sunny Crown', category: 'Head', rarity: 'Rare', trigger: { kind: 'quests', count: 10 }, featherCost: FEATHER_PRICE.Rare, plusOnly: true },
  { id: 'starry-beret', name: 'Starry Beret', category: 'Head', rarity: 'Rare', trigger: { kind: 'streak', days: 14 }, featherCost: FEATHER_PRICE.Rare, plusOnly: true },
  { id: 'golden-halo', name: 'Golden Halo', category: 'Head', rarity: 'Epic', trigger: { kind: 'streak', days: 30 }, featherCost: FEATHER_PRICE.Epic, plusOnly: true },
  { id: 'flower-sprout', name: 'Flower Sprout', category: 'Head', rarity: 'Rare', trigger: { kind: 'streak', days: 7 }, featherCost: FEATHER_PRICE.Rare, plusOnly: true },

  { id: 'tiny-bowtie', name: 'Tiny Bowtie', category: 'Neck', rarity: 'Common', trigger: { kind: 'starter' }, featherCost: FEATHER_PRICE.Common },
  { id: 'heart-scarf', name: 'Heart Scarf', category: 'Neck', rarity: 'Rare', trigger: { kind: 'streak', days: 5 }, featherCost: FEATHER_PRICE.Rare, plusOnly: true },

  { id: 'round-glasses', name: 'Round Glasses', category: 'Face', rarity: 'Common', trigger: { kind: 'quests', count: 5 }, featherCost: FEATHER_PRICE.Common },

  { id: 'lucky-clover', name: 'Lucky Clover', category: 'Chest', rarity: 'Epic', trigger: { kind: 'streak', days: 21 }, featherCost: FEATHER_PRICE.Epic, plusOnly: true },

  { id: 'rain-boots', name: 'Rain Boots', category: 'Feet', rarity: 'Common', trigger: { kind: 'streak', days: 2 }, featherCost: FEATHER_PRICE.Common },
  { id: 'cloud-slippers', name: 'Cloud Slippers', category: 'Feet', rarity: 'Rare', trigger: { kind: 'streak', days: 3 }, featherCost: FEATHER_PRICE.Rare, plusOnly: true },
  { id: 'explorer-boots', name: 'Explorer Boots', category: 'Feet', rarity: 'Rare', trigger: { kind: 'quests', count: 15 }, featherCost: FEATHER_PRICE.Rare, plusOnly: true },
  { id: 'golden-sneakers', name: 'Golden Sneakers', category: 'Feet', rarity: 'Epic', trigger: { kind: 'quests', count: 25 }, featherCost: FEATHER_PRICE.Epic, plusOnly: true },

  { id: 'sparkle-mittens', name: 'Sparkle Mittens', category: 'Wing', rarity: 'Common', trigger: { kind: 'quests', count: 3 }, featherCost: FEATHER_PRICE.Common },
  { id: 'cozy-cuffs', name: 'Cozy Cuffs', category: 'Wing', rarity: 'Common', trigger: { kind: 'quests', count: 5 }, featherCost: FEATHER_PRICE.Common },
  { id: 'paper-airplane', name: 'Paper Airplane', category: 'Wing', rarity: 'Rare', trigger: { kind: 'questRun', count: 3 }, featherCost: FEATHER_PRICE.Rare, plusOnly: true },
  { id: 'golden-feathers', name: 'Golden Feathers', category: 'Wing', rarity: 'Epic', trigger: { kind: 'streak', days: 30 }, featherCost: FEATHER_PRICE.Epic, plusOnly: true },

  { id: 'quiet-white', name: 'Quiet White', category: 'Backgrounds', rarity: 'Common', trigger: { kind: 'starter' }, featherCost: 0 },
  { id: 'morning-pond', name: 'Morning Pond', category: 'Backgrounds', rarity: 'Common', trigger: { kind: 'quests', count: 1 }, featherCost: FEATHER_PRICE.Common },
  { id: 'golden-hour-reeds', name: 'Golden Hour Reeds', category: 'Backgrounds', rarity: 'Rare', trigger: { kind: 'streak', days: 7 }, featherCost: FEATHER_PRICE.Rare, plusOnly: true },
  { id: 'lily-pad-meadow', name: 'Lily Pad Meadow', category: 'Backgrounds', rarity: 'Rare', trigger: { kind: 'quests', count: 15 }, featherCost: FEATHER_PRICE.Rare, plusOnly: true },
  { id: 'cozy-sunset', name: 'Cozy Sunset', category: 'Backgrounds', rarity: 'Rare', trigger: { kind: 'streak', days: 14 }, featherCost: FEATHER_PRICE.Rare, plusOnly: true },
  { id: 'starlight-pond', name: 'Starlight Pond', category: 'Backgrounds', rarity: 'Epic', trigger: { kind: 'streak', days: 21 }, featherCost: FEATHER_PRICE.Epic, plusOnly: true },
];

export const BACKGROUND_COLORS: Record<string, string> = {
  'quiet-white': '#FDFAF2',
  'morning-pond': '#D7EEF8',
  'golden-hour-reeds': '#FFE2B8',
  'lily-pad-meadow': '#DDF3D4',
  'cozy-sunset': '#FFD0B0',
  'starlight-pond': '#2C3358',
};

/** Closet backdrop. Quiet White is warm white, and unknown ids fall back to it. */
export function lookBackgroundColor(id: string | null | undefined): string {
  if (!id) {
    return BACKGROUND_COLORS['quiet-white']!;
  }
  return BACKGROUND_COLORS[id] ?? BACKGROUND_COLORS['quiet-white']!;
}

export function rewardById(id: string): RewardItem | undefined {
  return REWARDS.find((item) => item.id === id);
}

export function unlockLabel(item: RewardItem): string {
  if (item.featherCost <= 0) {
    return 'Already yours';
  }
  return `${item.featherCost} Feathers`;
}

export function categorySlot(category: RewardCategory): keyof EquippedLook {
  if (category === 'Head') {
    return 'head';
  }
  if (category === 'Neck') {
    return 'neck';
  }
  if (category === 'Face') {
    return 'face';
  }
  if (category === 'Chest') {
    return 'chest';
  }
  if (category === 'Feet') {
    return 'feet';
  }
  if (category === 'Wing') {
    return 'wing';
  }
  return 'background';
}

export type EquippedLook = {
  head: string | null;
  neck: string | null;
  face: string | null;
  chest: string | null;
  feet: string | null;
  wing: string | null;
  background: string;
};

/** Plain Ducky. Starter items stay owned, and they are not auto-worn. */
export const DEFAULT_LOOK: EquippedLook = {
  head: null,
  neck: null,
  face: null,
  chest: null,
  feet: null,
  wing: null,
  background: 'quiet-white',
};

export const WEAR_SLOTS = ['head', 'neck', 'face', 'chest', 'feet', 'wing'] as const;
