export type Stage = 'egg' | 'hatched' | 'name' | 'chip' | 'quest' | 'catch' | 'notify' | 'home';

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
  monthlyStartedDay: string | null;
  partyHat: boolean;
  look: string;
  giftClaimed: boolean;
  loreAskDay: string | null;
  debriefAiConsent: number;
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
  reachOutCount: number;
};

export type LoreKind =
  | 'birthday'
  | 'like'
  | 'dislike'
  | 'family'
  | 'pet'
  | 'work'
  | 'event'
  | 'worry'
  | 'win'
  | 'joke'
  | 'preference'
  | 'note'
  | 'milestone';

export type MemoryKind = LoreKind;

export type Memory = {
  id: string;
  duckytinId: string;
  kind: LoreKind;
  title: string;
  detail: string;
  source: string;
  aboutDate: string | null;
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

export type DebriefCapture = {
  personId: string | null;
  personName: string;
  memories: { kind: LoreKind; title: string; detail: string; source: string; aboutDate: string | null }[];
  quests: { title: string; sourceLine: string; energyMinutes: number; dueAt: string | null }[];
  followUps: string[];
};

export type DebriefDraft = DebriefCapture & {
  transcript: string;
  questTitle: string;
  questSource: string;
  energyMinutes: number;
  captures: DebriefCapture[];
};
