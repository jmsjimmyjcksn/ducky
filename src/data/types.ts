export type Stage = 'egg' | 'hatched' | 'name' | 'chip' | 'quest' | 'notify' | 'home';

export type Plan = 'free' | 'monthly';

export type Profile = {
  stage: Stage;
  onboarded: boolean;
  feathers: number;
  streakCount: number;
  streakFreezes: number;
  lastActionDay: string | null;
  restMode: boolean;
  notifications: boolean;
  micAsked: boolean;
  ringProgress: number;
  sparkDay: string | null;
  pendingName: string;
  pendingGroup: string;
  plan: Plan;
  packSpots: number;
  monthlyBonuses: number;
  partyHat: boolean;
  look: string;
  giftClaimed: boolean;
};

export type Duckytin = {
  id: string;
  name: string;
  groupName: string;
  hearts: number;
  questsCompleted: number;
  lastContactAt: string | null;
  energy: string;
  createdAt: string;
};

export type MemoryKind = 'family' | 'preference' | 'milestone';

export type Memory = {
  id: string;
  duckytinId: string;
  kind: MemoryKind;
  title: string;
  detail: string;
  createdAt: string;
};

export type Quest = {
  id: string;
  duckytinId: string;
  title: string;
  sourceLine: string;
  energyMinutes: number;
  status: 'open' | 'done' | 'snoozed';
  feathers: number;
  dueAt: string | null;
  createdAt: string;
};

export type Starter = {
  id: string;
  duckytinId: string;
  text: string;
};

export type DebriefDraft = {
  transcript: string;
  personId: string | null;
  personName: string;
  memories: { kind: MemoryKind; title: string; detail: string }[];
  questTitle: string;
  questSource: string;
  energyMinutes: number;
};
