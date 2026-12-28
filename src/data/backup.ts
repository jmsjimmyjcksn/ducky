/**
 * A Ducktin backup is a JSON file that stays on the phone.
 * It is a copy of the local pond, not a store receipt.
 */

const FREE_SLOTS = 5;
const MONTHLY_SLOTS = 25;
const MAX_PEOPLE = 200;
const MAX_ROWS = 2000;
const MAX_TEXT = 280;

const stages = ['egg', 'hatched', 'name', 'chip', 'quest', 'catch', 'notify', 'home'] as const;
const plans = ['free', 'monthly'] as const;
const kinds = ['family', 'preference', 'milestone', 'birthday', 'like', 'dislike', 'pet', 'work', 'event', 'worry', 'win', 'joke', 'note'] as const;
const statuses = ['open', 'done', 'snoozed'] as const;

export type BackupIssue = 'unreadable' | 'unknown-version' | 'incomplete' | 'too-big' | 'over-spots';

export type BackupProfile = {
  stage: (typeof stages)[number];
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
  plan: (typeof plans)[number];
  packSpots: number;
  monthlyBonuses: number;
  monthlyStartedDay?: string | null;
  partyHat: boolean;
  look: string;
  giftClaimed: boolean;
  loreAskDay: string | null;
  debriefAiConsent?: number;
};

export type BackupPerson = {
  id: string;
  name: string;
  groupName: string;
  hearts: number;
  questsCompleted: number;
  lastContactAt: string | null;
  energy: string;
  createdAt: string;
  reachOutCount?: number;
};

export type BackupMemory = {
  id: string;
  duckytinId: string;
  kind: (typeof kinds)[number];
  title: string;
  detail: string;
  source: string;
  aboutDate: string | null;
  createdAt: string;
};

export type BackupQuest = {
  id: string;
  duckytinId: string;
  title: string;
  sourceLine: string;
  energyMinutes: number;
  status: (typeof statuses)[number];
  feathers: number;
  dueAt: string | null;
  createdAt: string;
};

export type BackupStarter = {
  id: string;
  duckytinId: string;
  text: string;
};

export type BackupFile = {
  version: 1;
  exportedAt: string;
  profile: BackupProfile;
  duckytins: BackupPerson[];
  memories: BackupMemory[];
  quests: BackupQuest[];
  starters: BackupStarter[];
};

export type BackupResult = { ok: true; file: BackupFile } | { ok: false; issue: BackupIssue };

export function entitlementAllowsCount(count: number, state: { plan: 'free' | 'monthly'; packSpots: number; monthlyBonuses: number }): boolean {
  const packs = Math.max(0, state.packSpots);
  const limit = state.plan === 'monthly' ? MONTHLY_SLOTS + Math.max(0, state.monthlyBonuses) + packs : FREE_SLOTS + packs;
  return count <= limit;
}

export function buildBackup(
  input: {
    profile: BackupProfile;
    duckytins: BackupPerson[];
    memories: BackupMemory[];
    quests: BackupQuest[];
    starters: BackupStarter[];
  },
  exportedAt: string,
): BackupFile {
  return {
    version: 1,
    exportedAt,
    profile: input.profile,
    duckytins: input.duckytins,
    memories: input.memories,
    quests: input.quests,
    starters: input.starters,
  };
}

export function serializeBackup(file: BackupFile): string {
  return JSON.stringify(file, null, 2);
}

export function parseBackup(raw: string): BackupResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, issue: 'unreadable' };
  }
  if (!isRecord(parsed)) {
    return { ok: false, issue: 'unreadable' };
  }
  if (parsed.version !== 1) {
    return { ok: false, issue: 'unknown-version' };
  }
  if (!isShortText(parsed.exportedAt, 40)) {
    return { ok: false, issue: 'incomplete' };
  }
  const profile = readProfile(parsed.profile);
  if (!profile) {
    return { ok: false, issue: 'incomplete' };
  }
  const duckytins = readPeople(parsed.duckytins);
  const memories = readMemories(parsed.memories);
  const quests = readQuests(parsed.quests);
  const starters = readStarters(parsed.starters);
  const rows = [duckytins, memories, quests, starters];
  if (rows.some((row) => row === 'big')) {
    return { ok: false, issue: 'too-big' };
  }
  if (rows.some((row) => row == null)) {
    return { ok: false, issue: 'incomplete' };
  }
  if (!Array.isArray(duckytins) || !Array.isArray(memories) || !Array.isArray(quests) || !Array.isArray(starters)) {
    return { ok: false, issue: 'incomplete' };
  }
  const ids = new Set(duckytins.map((person) => person.id));
  const dangling =
    memories.some((memory) => !ids.has(memory.duckytinId)) ||
    quests.some((quest) => !ids.has(quest.duckytinId)) ||
    starters.some((starter) => !ids.has(starter.duckytinId));
  if (dangling) {
    return { ok: false, issue: 'incomplete' };
  }
  if (!entitlementAllowsCount(duckytins.length, profile)) {
    return { ok: false, issue: 'over-spots' };
  }
  return {
    ok: true,
    file: {
      version: 1,
      exportedAt: parsed.exportedAt,
      profile,
      duckytins,
      memories,
      quests,
      starters,
    },
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isShortText(value: unknown, max: number): value is string {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= max;
}

function isText(value: unknown, max: number): value is string {
  return typeof value === 'string' && value.length <= max;
}

function isNullableText(value: unknown): value is string | null {
  return value === null || isText(value, 40);
}

function isWhole(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;
}

function isBool(value: unknown): value is boolean {
  return typeof value === 'boolean';
}

function uniqueIds(rows: { id: string }[]): boolean {
  return new Set(rows.map((row) => row.id)).size === rows.length;
}

function readProfile(value: unknown): BackupProfile | null {
  if (!isRecord(value)) {
    return null;
  }
  if (!stages.includes(value.stage as (typeof stages)[number])) {
    return null;
  }
  if (!plans.includes(value.plan as (typeof plans)[number])) {
    return null;
  }
  if (
    !isBool(value.onboarded) ||
    !isWhole(value.feathers, 0, 1_000_000) ||
    !isWhole(value.streakCount, 0, 100_000) ||
    !isWhole(value.streakFreezes, 0, 100) ||
    !isNullableText(value.lastActionDay) ||
    !isBool(value.restMode) ||
    !isBool(value.notifications) ||
    !isBool(value.micAsked) ||
    !isWhole(value.ringProgress, 0, 5) ||
    !isNullableText(value.sparkDay) ||
    !isText(value.pendingName, 80) ||
    !isText(value.pendingGroup, 40) ||
    !isWhole(value.packSpots, 0, 100) ||
    !isWhole(value.monthlyBonuses, 0, 100) ||
    (value.monthlyStartedDay != null && !isShortText(value.monthlyStartedDay, 40)) ||
    !isBool(value.partyHat) ||
    !isText(value.look, 40) ||
    !isBool(value.giftClaimed) ||
    (value.loreAskDay != null && !isShortText(value.loreAskDay, 40))
  ) {
    return null;
  }
  return {
    stage: value.stage as BackupProfile['stage'],
    onboarded: value.onboarded,
    feathers: value.feathers,
    streakCount: value.streakCount,
    streakFreezes: value.streakFreezes,
    lastActionDay: value.lastActionDay,
    restMode: value.restMode,
    notifications: value.notifications,
    micAsked: value.micAsked,
    ringProgress: value.ringProgress,
    sparkDay: value.sparkDay,
    pendingName: value.pendingName,
    pendingGroup: value.pendingGroup,
    plan: value.plan as BackupProfile['plan'],
    packSpots: value.packSpots,
    monthlyBonuses: value.monthlyBonuses,
    monthlyStartedDay:
      value.monthlyStartedDay == null
        ? null
        : isShortText(value.monthlyStartedDay, 40)
          ? value.monthlyStartedDay
          : null,
    partyHat: value.partyHat,
    look: value.look,
    giftClaimed: value.giftClaimed,
    loreAskDay: value.loreAskDay == null ? null : isShortText(value.loreAskDay, 40) ? value.loreAskDay : null,
    debriefAiConsent: isWhole(value.debriefAiConsent, 0, 2) ? value.debriefAiConsent : 0,
  };
}

function readPeople(value: unknown): BackupPerson[] | null | 'big' {
  if (!Array.isArray(value)) {
    return null;
  }
  if (value.length > MAX_PEOPLE) {
    return 'big';
  }
  const people: BackupPerson[] = [];
  for (const row of value) {
    if (!isRecord(row)) {
      return null;
    }
    if (
      !isShortText(row.id, 80) ||
      !isShortText(row.name, 80) ||
      !isShortText(row.groupName, 40) ||
      !isWhole(row.hearts, 1, 5) ||
      !isWhole(row.questsCompleted, 0, 100_000) ||
      !isNullableText(row.lastContactAt) ||
      !isShortText(row.energy, 40) ||
      !isShortText(row.createdAt, 40)
    ) {
      return null;
    }
    people.push({
      id: row.id,
      name: row.name.trim(),
      groupName: row.groupName.trim(),
      hearts: row.hearts,
      questsCompleted: row.questsCompleted,
      lastContactAt: row.lastContactAt,
      energy: row.energy,
      createdAt: row.createdAt,
      reachOutCount: isWhole(row.reachOutCount, 0, 100_000) ? row.reachOutCount : 0,
    });
  }
  return uniqueIds(people) ? people : null;
}

function readMemories(value: unknown): BackupMemory[] | null | 'big' {
  if (!Array.isArray(value)) {
    return null;
  }
  if (value.length > MAX_ROWS) {
    return 'big';
  }
  const memories: BackupMemory[] = [];
  for (const row of value) {
    if (!isRecord(row)) {
      return null;
    }
    if (
      !isShortText(row.id, 80) ||
      !isShortText(row.duckytinId, 80) ||
      !kinds.includes(row.kind as (typeof kinds)[number]) ||
      !isText(row.title, MAX_TEXT) ||
      !isText(row.detail, MAX_TEXT) ||
      !isShortText(row.createdAt, 40)
    ) {
      return null;
    }
    const source = row.source == null || row.source === '' ? 'note' : isShortText(row.source, 40) ? row.source : null;
    const aboutDate = row.aboutDate == null || row.aboutDate === '' ? null : isShortText(row.aboutDate, 40) ? row.aboutDate : null;
    if (!source || (row.aboutDate != null && row.aboutDate !== '' && !aboutDate)) {
      return null;
    }
    memories.push({
      id: row.id,
      duckytinId: row.duckytinId,
      kind: row.kind as BackupMemory['kind'],
      title: row.title,
      detail: row.detail,
      source,
      aboutDate,
      createdAt: row.createdAt,
    });
  }
  return uniqueIds(memories) ? memories : null;
}

function readQuests(value: unknown): BackupQuest[] | null | 'big' {
  if (!Array.isArray(value)) {
    return null;
  }
  if (value.length > MAX_ROWS) {
    return 'big';
  }
  const quests: BackupQuest[] = [];
  for (const row of value) {
    if (!isRecord(row)) {
      return null;
    }
    if (
      !isShortText(row.id, 80) ||
      !isShortText(row.duckytinId, 80) ||
      !isText(row.title, MAX_TEXT) ||
      !isText(row.sourceLine, MAX_TEXT) ||
      !isWhole(row.energyMinutes, 1, 180) ||
      !statuses.includes(row.status as (typeof statuses)[number]) ||
      !isWhole(row.feathers, 0, 10_000) ||
      !isNullableText(row.dueAt) ||
      !isShortText(row.createdAt, 40)
    ) {
      return null;
    }
    quests.push({
      id: row.id,
      duckytinId: row.duckytinId,
      title: row.title,
      sourceLine: row.sourceLine,
      energyMinutes: row.energyMinutes,
      status: row.status as BackupQuest['status'],
      feathers: row.feathers,
      dueAt: row.dueAt,
      createdAt: row.createdAt,
    });
  }
  return uniqueIds(quests) ? quests : null;
}

function readStarters(value: unknown): BackupStarter[] | null | 'big' {
  if (!Array.isArray(value)) {
    return null;
  }
  if (value.length > MAX_ROWS) {
    return 'big';
  }
  const starters: BackupStarter[] = [];
  for (const row of value) {
    if (!isRecord(row)) {
      return null;
    }
    if (!isShortText(row.id, 80) || !isShortText(row.duckytinId, 80) || !isShortText(row.text, MAX_TEXT)) {
      return null;
    }
    starters.push({ id: row.id, duckytinId: row.duckytinId, text: row.text.trim() });
  }
  return uniqueIds(starters) ? starters : null;
}
