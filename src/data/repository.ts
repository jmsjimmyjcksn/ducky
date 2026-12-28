import type { SQLiteDatabase } from 'expo-sqlite';

import { buildBackup, serializeBackup, type BackupFile } from '@/data/backup';
import { deletePersonStatements, draftMentionsPerson } from '@/data/delete-person';
import { createMockStore } from '@/purchases/mock';
import { purchaseMessages } from '@/purchases/messages';
import type { EntitlementStore, PurchaseResult } from '@/purchases/types';
import { dedupeQuests, mergeLore, type LoreFact, type QuestIdea } from '@/debrief/capture';
import { funConfig } from '@/fun/config';
import { boostedAmount, chestReady, CHEST_FEATHERS, decorCost, magnetActive, magnetUntil, noteQuestToday, POND_DECOR, trySpendFeathers } from '@/fun/rules';
import { morningSendAlreadyCounted, postcardStatusAfterSave, requirePersonId, requireThought } from '@/data/backend';
import { nextGrowthStage } from '@/companion/growth';
import {
  MYSTERY_BOX_COST,
  mysteryDayKey,
  opensLeft,
  rollMysteryPrize,
  type MysteryPrize,
} from '@/rewards/mystery';
import { DEFAULT_LOOK, rewardById, type EquippedLook, type RewardItem } from '@/rewards/catalog';
import { equipItem, mergeUnlocked, newlyUnlocked, sanitizeLook, starterUnlocked } from '@/rewards/unlock';
import { applyStreakWithShields, isPlusPlan, monthlyPlusDrop, plusFeatherAward, refillPlusShields } from '@/plus/perks';
import type {
  DebriefDraft,
  Duckytin,
  Memory,
  Profile,
  Quest,
  Starter,
} from '@/data/types';
import {
  awardFeathers,
  canAddDuckytin,
  dayKey,
  featherAwards,
  monthlyBonusSpots,
  heartsForQuests,
  type FeatherAward,
} from '@/game/rules';

type ProfileRow = {
  stage: Profile['stage'];
  onboarded: number;
  feathers: number;
  streak_count: number;
  streak_freezes: number;
  last_action_day: string | null;
  rest_mode: number;
  notifications: number;
    mic_asked: number;
    debrief_ai_consent: number;
  ring_progress: number;
  spark_day: string | null;
  pending_name: string;
  pending_group: string;
  plan: Profile['plan'];
  pack_spots: number;
  monthly_bonuses: number;
  monthly_started_day: string | null;
  party_hat: number;
  look: string;
  gift_claimed: number;
  lore_ask_day: string | null;
};

function createId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function mapProfile(row: ProfileRow): Profile {
  return {
    stage: row.stage,
    onboarded: row.onboarded === 1,
    feathers: row.feathers,
    streakCount: row.streak_count,
    streakFreezes: row.streak_freezes,
    lastActionDay: row.last_action_day,
    restMode: row.rest_mode === 1,
    notifications: row.notifications === 1,
    micAsked: row.mic_asked === 1,
    debriefAiConsent: row.debrief_ai_consent ?? 0,
    ringProgress: row.ring_progress,
    sparkDay: row.spark_day,
    pendingName: row.pending_name,
    pendingGroup: row.pending_group,
    plan: row.plan,
    packSpots: row.pack_spots,
    monthlyBonuses: row.monthly_bonuses,
    monthlyStartedDay: row.monthly_started_day ?? null,
    partyHat: row.party_hat === 1,
    look: row.look,
    giftClaimed: row.gift_claimed === 1,
    loreAskDay: row.lore_ask_day,
  };
}

async function ensureColumn(db: SQLiteDatabase, table: string, column: string, statement: string) {
  const rows = await db.getAllAsync<{ name: string }>(`PRAGMA table_info(${table})`);
  if (!rows.some((row) => row.name === column)) {
    await db.execAsync(statement);
  }
}

export async function migrate(db: SQLiteDatabase): Promise<void> {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS profile (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      stage TEXT NOT NULL DEFAULT 'egg',
      onboarded INTEGER NOT NULL DEFAULT 0,
      feathers INTEGER NOT NULL DEFAULT 0,
      streak_count INTEGER NOT NULL DEFAULT 0,
      streak_freezes INTEGER NOT NULL DEFAULT 2,
      last_action_day TEXT,
      rest_mode INTEGER NOT NULL DEFAULT 0,
      notifications INTEGER NOT NULL DEFAULT 0,
      mic_asked INTEGER NOT NULL DEFAULT 0,
      ring_progress INTEGER NOT NULL DEFAULT 0,
      spark_day TEXT,
      pending_name TEXT NOT NULL DEFAULT '',
      pending_group TEXT NOT NULL DEFAULT 'Friend',
      plan TEXT NOT NULL DEFAULT 'free',
      pack_spots INTEGER NOT NULL DEFAULT 0,
      monthly_bonuses INTEGER NOT NULL DEFAULT 0,
      monthly_started_day TEXT,
      party_hat INTEGER NOT NULL DEFAULT 0,
      look TEXT NOT NULL DEFAULT 'none',
      gift_claimed INTEGER NOT NULL DEFAULT 0,
      lore_ask_day TEXT,
      debrief_ai_consent INTEGER NOT NULL DEFAULT 0
    );
    INSERT OR IGNORE INTO profile (id) VALUES (1);
    CREATE TABLE IF NOT EXISTS duckytins (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      group_name TEXT NOT NULL,
      hearts INTEGER NOT NULL,
      quests_completed INTEGER NOT NULL,
      last_contact_at TEXT,
      energy TEXT NOT NULL,
      created_at TEXT NOT NULL,
      reach_out_count INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS memories (
      id TEXT PRIMARY KEY,
      duckytin_id TEXT NOT NULL,
      kind TEXT NOT NULL,
      title TEXT NOT NULL,
      detail TEXT NOT NULL,
      created_at TEXT NOT NULL,
      source TEXT NOT NULL DEFAULT 'note',
      about_date TEXT
    );
    CREATE TABLE IF NOT EXISTS quests (
      id TEXT PRIMARY KEY,
      duckytin_id TEXT NOT NULL,
      title TEXT NOT NULL,
      source_line TEXT NOT NULL,
      energy_minutes INTEGER NOT NULL,
      status TEXT NOT NULL,
      feathers INTEGER NOT NULL,
      due_at TEXT,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS starters (
      id TEXT PRIMARY KEY,
      duckytin_id TEXT NOT NULL,
      text TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS fun (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      boost_until TEXT,
      boost_kind TEXT,
      quests_today INTEGER NOT NULL DEFAULT 0,
      quests_day TEXT,
      chest_day TEXT,
      owned_decor TEXT NOT NULL DEFAULT '',
      unlocked_rewards TEXT NOT NULL DEFAULT 'quiet-white',
      equipped_look TEXT NOT NULL DEFAULT '',
      pending_rewards TEXT NOT NULL DEFAULT '',
      quests_completed INTEGER NOT NULL DEFAULT 0,
      quest_run INTEGER NOT NULL DEFAULT 0,
      plus_shields INTEGER NOT NULL DEFAULT 0,
      plus_shield_month TEXT,
      plus_drop_month TEXT,
      shield_notice TEXT
    );
    INSERT OR IGNORE INTO fun (id) VALUES (1);
  `);
  await ensureColumn(db, 'profile', 'lore_ask_day', 'ALTER TABLE profile ADD COLUMN lore_ask_day TEXT');
  await ensureColumn(db, 'profile', 'debrief_ai_consent', 'ALTER TABLE profile ADD COLUMN debrief_ai_consent INTEGER NOT NULL DEFAULT 0');
  await ensureColumn(db, 'profile', 'monthly_started_day', 'ALTER TABLE profile ADD COLUMN monthly_started_day TEXT');
  await ensureColumn(db, 'memories', 'source', "ALTER TABLE memories ADD COLUMN source TEXT NOT NULL DEFAULT 'note'");
  await ensureColumn(db, 'memories', 'about_date', 'ALTER TABLE memories ADD COLUMN about_date TEXT');
  await ensureColumn(db, 'fun', 'owned_decor', "ALTER TABLE fun ADD COLUMN owned_decor TEXT NOT NULL DEFAULT ''");
  await ensureColumn(db, 'fun', 'unlocked_rewards', "ALTER TABLE fun ADD COLUMN unlocked_rewards TEXT NOT NULL DEFAULT 'quiet-white'");
  await db.runAsync(
    "UPDATE fun SET unlocked_rewards = 'quiet-white', equipped_look = '' WHERE unlocked_rewards = 'quiet-white,cozy-beanie,tiny-bowtie' OR unlocked_rewards = 'cozy-beanie,tiny-bowtie,quiet-white'",
  );
  await ensureColumn(db, 'fun', 'equipped_look', "ALTER TABLE fun ADD COLUMN equipped_look TEXT NOT NULL DEFAULT ''");
  await ensureColumn(db, 'fun', 'pending_rewards', "ALTER TABLE fun ADD COLUMN pending_rewards TEXT NOT NULL DEFAULT ''");
  await ensureColumn(db, 'fun', 'quests_completed', 'ALTER TABLE fun ADD COLUMN quests_completed INTEGER NOT NULL DEFAULT 0');
  await ensureColumn(db, 'fun', 'quest_run', 'ALTER TABLE fun ADD COLUMN quest_run INTEGER NOT NULL DEFAULT 0');
  await ensureColumn(db, 'fun', 'plus_shields', 'ALTER TABLE fun ADD COLUMN plus_shields INTEGER NOT NULL DEFAULT 0');
  await ensureColumn(db, 'fun', 'plus_shield_month', 'ALTER TABLE fun ADD COLUMN plus_shield_month TEXT');
  await ensureColumn(db, 'fun', 'plus_drop_month', 'ALTER TABLE fun ADD COLUMN plus_drop_month TEXT');
  await ensureColumn(db, 'fun', 'shield_notice', 'ALTER TABLE fun ADD COLUMN shield_notice TEXT');
  await ensureColumn(db, 'fun', 'mystery_day', 'ALTER TABLE fun ADD COLUMN mystery_day TEXT');
  await ensureColumn(db, 'fun', 'mystery_used', 'ALTER TABLE fun ADD COLUMN mystery_used INTEGER NOT NULL DEFAULT 0');
  await ensureColumn(db, 'fun', 'mystery_bonus', 'ALTER TABLE fun ADD COLUMN mystery_bonus INTEGER NOT NULL DEFAULT 0');
  await ensureColumn(db, 'fun', 'mystery_debrief_day', 'ALTER TABLE fun ADD COLUMN mystery_debrief_day TEXT');
  await ensureColumn(db, 'fun', 'mystery_quest_day', 'ALTER TABLE fun ADD COLUMN mystery_quest_day TEXT');
  await ensureColumn(db, 'fun', 'mystery_prize', 'ALTER TABLE fun ADD COLUMN mystery_prize TEXT');
  await ensureColumn(db, 'fun', 'reward_stacks', "ALTER TABLE fun ADD COLUMN reward_stacks TEXT NOT NULL DEFAULT '{}'");
  await ensureColumn(db, 'fun', 'mystery_dry', 'ALTER TABLE fun ADD COLUMN mystery_dry INTEGER NOT NULL DEFAULT 0');
  await ensureColumn(db, 'duckytins', 'reach_out_count', 'ALTER TABLE duckytins ADD COLUMN reach_out_count INTEGER NOT NULL DEFAULT 0');
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS draft (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      payload TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS redesign (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      morning_person_id TEXT,
      morning_day TEXT,
      send_person_id TEXT,
      send_started_at TEXT,
      send_via_app INTEGER NOT NULL DEFAULT 0,
      send_completed_day TEXT,
      reply_person_id TEXT,
      reply_note TEXT,
      growth_stage INTEGER NOT NULL DEFAULT 3
    );
    INSERT OR IGNORE INTO redesign (id) VALUES (1);
    CREATE TABLE IF NOT EXISTS postcards (
      id TEXT PRIMARY KEY,
      duckytin_id TEXT NOT NULL,
      note TEXT NOT NULL,
      stage INTEGER NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);
}

export class Repository {
  constructor(
    private readonly db: SQLiteDatabase,
    private readonly store: EntitlementStore = createMockStore(),
  ) {}

  async getProfile() {
    const row = await this.db.getFirstAsync<ProfileRow>('SELECT * FROM profile WHERE id = 1');
    if (!row) {
      throw new Error('Profile missing');
    }
    return mapProfile(row);
  }

  private async saveFeathers(award: FeatherAward) {
    const partyHat = award.level >= 4 ? 1 : 0;
    await this.db.runAsync('UPDATE profile SET feathers = ?, party_hat = CASE WHEN ? = 1 THEN 1 ELSE party_hat END WHERE id = 1', award.feathers, partyHat);
    return award;
  }

  private async touchStreak(today = dayKey(new Date())) {
    const profile = await this.getProfile();
    if (profile.restMode) {
      return;
    }
    await this.refreshPlusPerks(today);
    const fun = await this.getFun();
    const next = applyStreakWithShields(
      { count: profile.streakCount, freezes: profile.streakFreezes, lastDay: profile.lastActionDay },
      fun.plusShields,
      today,
      isPlusPlan(profile.plan),
    );
    await this.db.runAsync(
      'UPDATE profile SET streak_count = ?, streak_freezes = ?, last_action_day = ? WHERE id = 1',
      next.count,
      next.freezes,
      next.lastDay,
    );
    await this.db.runAsync(
      'UPDATE fun SET plus_shields = ?, shield_notice = ? WHERE id = 1',
      next.shields,
      next.notice,
    );
  }

  async setStage(stage: Profile['stage']) {
    const onboarded = stage === 'home' ? 1 : 0;
    await this.db.runAsync('UPDATE profile SET stage = ?, onboarded = ? WHERE id = 1', stage, onboarded);
  }

  async setPending(name: string, group: string) {
    await this.db.runAsync('UPDATE profile SET pending_name = ?, pending_group = ? WHERE id = 1', name.trim(), group);
  }

  async createFirstPerson() {
    const profile = await this.getProfile();
    const name = profile.pendingName.trim() || 'Sam';
    const id = await this.insertPerson(name, profile.pendingGroup || 'Friend');
    const now = new Date().toISOString();
    await this.db.runAsync(
      `INSERT INTO quests (id, duckytin_id, title, source_line, energy_minutes, status, feathers, due_at, created_at)
       VALUES (?, ?, ?, ?, ?, 'open', ?, NULL, ?)`,
      createId(),
      id,
      `Say hi to ${name}`,
      'A quick text is enough.',
      2,
      featherAwards.quest,
      now,
    );
    await this.db.runAsync(
      'INSERT INTO starters (id, duckytin_id, text) VALUES (?, ?, ?)',
      createId(),
      id,
      `How are you, ${name}?`,
    );
    await this.db.runAsync("UPDATE profile SET stage = 'catch', ring_progress = 1 WHERE id = 1");
    return id;
  }

  private async insertPerson(name: string, groupName: string) {
    const id = createId();
    const now = new Date().toISOString();
    await this.db.runAsync(
      `INSERT INTO duckytins (id, name, group_name, hearts, quests_completed, last_contact_at, energy, created_at, reach_out_count)
       VALUES (?, ?, ?, 1, 0, NULL, 'Low', ?, 0)`,
      id,
      name,
      groupName,
      now,
    );
    return id;
  }

  async listPeople() {
    return await this.db.getAllAsync<Duckytin>(
      `SELECT id, name, group_name as groupName, hearts, quests_completed as questsCompleted,
              last_contact_at as lastContactAt, energy, created_at as createdAt,
              reach_out_count as reachOutCount
       FROM duckytins ORDER BY name COLLATE NOCASE`,
    );
  }

  async getPerson(id: string) {
    return (
      await this.db.getFirstAsync<Duckytin>(
        `SELECT id, name, group_name as groupName, hearts, quests_completed as questsCompleted,
                last_contact_at as lastContactAt, energy, created_at as createdAt,
                reach_out_count as reachOutCount
         FROM duckytins WHERE id = ?`,
        id,
      ) ?? null
    );
  }

  async listQuests(personId?: string) {
    if (personId) {
      return await this.db.getAllAsync<Quest>(
        `SELECT id, duckytin_id as duckytinId, title, source_line as sourceLine, energy_minutes as energyMinutes,
                status, feathers, due_at as dueAt, created_at as createdAt
         FROM quests WHERE duckytin_id = ? ORDER BY created_at`,
        personId,
      );
    }
    return await this.db.getAllAsync<Quest>(
      `SELECT id, duckytin_id as duckytinId, title, source_line as sourceLine, energy_minutes as energyMinutes,
              status, feathers, due_at as dueAt, created_at as createdAt
       FROM quests ORDER BY energy_minutes, created_at`,
    );
  }

  async listMemories(personId: string) {
    return await this.db.getAllAsync<Memory>(
      `SELECT id, duckytin_id as duckytinId, kind, title, detail, COALESCE(source, 'note') as source, about_date as aboutDate, created_at as createdAt
       FROM memories WHERE duckytin_id = ? ORDER BY created_at DESC`,
      personId,
    );
  }

  async listAllMemories() {
    return await this.db.getAllAsync<Memory>(
      `SELECT id, duckytin_id as duckytinId, kind, title, detail, COALESCE(source, 'note') as source, about_date as aboutDate, created_at as createdAt
       FROM memories ORDER BY created_at DESC`,
    );
  }

  async listAllStarters() {
    return await this.db.getAllAsync<Starter>('SELECT id, duckytin_id as duckytinId, text FROM starters');
  }

  async listStarters(personId: string) {
    return await this.db.getAllAsync<Starter>(
      'SELECT id, duckytin_id as duckytinId, text FROM starters WHERE duckytin_id = ?',
      personId,
    );
  }

  async countPeople() {
    const row = await this.db.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM duckytins');
    return row?.count ?? 0;
  }

  async canAddPerson() {
    const profile = await this.getProfile();
    return canAddDuckytin(await this.countPeople(), {
      plan: profile.plan,
      packSpots: profile.packSpots,
      monthlyBonuses: profile.monthlyBonuses,
    });
  }

  async addPerson(name: string, groupName: string) {
    if (!(await this.canAddPerson())) {
      return { ok: false };
    }
    return { ok: true, id: await this.insertPerson(name.trim(), groupName) };
  }

  async completeQuest(id: string) {
    const quest = await this.db.getFirstAsync<Quest>(
      `SELECT id, duckytin_id as duckytinId, title, source_line as sourceLine, energy_minutes as energyMinutes,
              status, feathers, due_at as dueAt, created_at as createdAt
       FROM quests WHERE id = ?`,
      id,
    );
    if (!quest || quest.status === 'done') {
      return null;
    }
    await this.db.runAsync("UPDATE quests SET status = 'done' WHERE id = ?", id);
    await this.noteContact(quest.duckytinId);
    const person = await this.getPerson(quest.duckytinId);
    if (person) {
      const completed = person.questsCompleted + 1;
      await this.db.runAsync(
        'UPDATE duckytins SET quests_completed = ?, hearts = ? WHERE id = ?',
        completed,
        heartsForQuests(completed),
        person.id,
      );
    }
    const award = await this.awardPlusEligible(quest.feathers);
    await this.touchStreak();
    await this.db.runAsync('UPDATE profile SET ring_progress = MIN(5, ring_progress + 1) WHERE id = 1');
    const today = dayKey(new Date());
    const fun = await this.getFun();
    const next = noteQuestToday(fun.questsToday, fun.questsDay, today);
    const doneCount = await this.countDoneQuests();
    await this.db.runAsync(
      'UPDATE fun SET quests_today = ?, quests_day = ?, quests_completed = ?, quest_run = ? WHERE id = 1',
      next.done,
      next.day,
      doneCount,
      fun.questRun + 1,
    );
    await this.grantMysteryOpen('quest');
    const unlocked = await this.evaluateRewards();
    return { ...award, chestReady: chestReady(next.done, fun.chestDay, today), unlocked };
  }

  async snoozeQuest(id: string) {
    await this.db.runAsync("UPDATE quests SET status = 'snoozed' WHERE id = ? AND status = 'open'", id);
    await this.db.runAsync('UPDATE fun SET quest_run = 0 WHERE id = 1');
  }

  private async noteContact(personId: string) {
    await this.db.runAsync(
      'UPDATE duckytins SET last_contact_at = ?, reach_out_count = COALESCE(reach_out_count, 0) + 1 WHERE id = ?',
      new Date().toISOString(),
      personId,
    );
  }

  async ping(personId: string) {
    await this.noteContact(personId);
    await this.touchStreak();
    const award = await this.awardBase(featherAwards.ping);
    const unlocked = await this.evaluateRewards();
    return { ...award, unlocked };
  }

  async completeSpark() {
    const today = dayKey(new Date());
    const profile = await this.getProfile();
    if (profile.sparkDay === today) {
      return null;
    }
    await this.db.runAsync('UPDATE profile SET spark_day = ? WHERE id = 1', today);
    await this.touchStreak();
    const updated = await this.getProfile();
    const award = await this.saveFeathers(awardFeathers(updated.feathers, await this.boostAmount(featherAwards.spark)));
    await this.startBoost('spark');
    const unlocked = await this.evaluateRewards();
    return { ...award, unlocked };
  }

  async setDraft(draft: DebriefDraft) {
    const payload = JSON.stringify(draft);
    await this.db.runAsync(
      'INSERT INTO draft (id, payload) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET payload = excluded.payload',
      payload,
    );
  }

  async getDraft() {
    const row = await this.db.getFirstAsync<{ payload: string }>('SELECT payload FROM draft WHERE id = 1');
    if (!row) {
      return null;
    }
    return JSON.parse(row.payload) as DebriefDraft;
  }

  async clearDraft() {
    await this.db.runAsync('DELETE FROM draft WHERE id = 1');
  }

  async saveCaptured(group: {
    personId: string | null;
    personName: string;
    memories: { kind: Memory['kind']; title: string; detail: string; source: string; aboutDate: string | null }[];
    quests: { title: string; sourceLine: string; energyMinutes: number; dueAt: string | null }[];
  }) {
    let personId = group.personId;
    if (!personId || !(await this.getPerson(personId))) {
      const people = await this.listPeople();
      const existing = people.find((person) => person.name.toLowerCase() === group.personName.trim().toLowerCase());
      personId = existing?.id ?? (await this.insertPerson(group.personName.trim() || 'Someone', 'Friend'));
    }
    const now = new Date().toISOString();
    const existing = await this.listMemories(personId);
    const stored: (LoreFact & { id?: string; createdAt?: string })[] = existing.map((memory) => ({
      id: memory.id,
      kind: memory.kind,
      title: memory.title,
      detail: memory.detail,
      source: memory.source,
      aboutDate: memory.aboutDate,
      createdAt: memory.createdAt,
    }));
    const merged = mergeLore(stored, group.memories);
    await this.db.runAsync('DELETE FROM memories WHERE duckytin_id = ?', personId);
    for (const item of merged) {
      const kept = item as LoreFact & { id?: string; createdAt?: string };
      await this.db.runAsync(
        `INSERT INTO memories (id, duckytin_id, kind, title, detail, source, about_date, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        kept.id ?? createId(),
        personId,
        item.kind,
        item.title,
        item.detail,
        item.source || 'note',
        item.aboutDate,
        kept.createdAt ?? now,
      );
    }
    const open = (await this.listQuests(personId)).filter((quest) => quest.status === 'open').map((quest) => quest.title);
    const ideas: QuestIdea[] = group.quests.map((quest) => ({
      title: quest.title,
      sourceLine: quest.sourceLine,
      energyMinutes: quest.energyMinutes,
      dueAt: quest.dueAt,
      feathers: featherAwards.quest,
    }));
    for (const quest of dedupeQuests(ideas, open)) {
      if (!quest.title.trim()) {
        continue;
      }
      await this.db.runAsync(
        `INSERT INTO quests (id, duckytin_id, title, source_line, energy_minutes, status, feathers, due_at, created_at)
         VALUES (?, ?, ?, ?, ?, 'open', ?, ?, ?)`,
        createId(),
        personId,
        quest.title.trim(),
        quest.sourceLine,
        quest.energyMinutes,
        quest.feathers,
        quest.dueAt,
        now,
      );
    }
    return personId;
  }

  async saveDebrief(draft: DebriefDraft) {
    const groups = draft.captures?.length
      ? draft.captures
      : [
          {
            personId: draft.personId,
            personName: draft.personName,
            memories: draft.memories,
            quests: draft.quests?.length
              ? draft.quests
              : draft.questTitle.trim()
                ? [{ title: draft.questTitle, sourceLine: draft.questSource, energyMinutes: draft.energyMinutes, dueAt: null }]
                : [],
            followUps: draft.followUps ?? [],
          },
        ];
    let personId = draft.personId;
    for (const group of groups) {
      const saved = await this.saveCaptured(group);
      if (!personId || group.personName.toLowerCase() === draft.personName.toLowerCase()) {
        personId = saved;
      }
    }
    personId = personId ?? (await this.saveCaptured(groups[0] ?? { personId: null, personName: draft.personName, memories: [], quests: [] }));
    await this.db.runAsync('DELETE FROM starters WHERE duckytin_id = ?', personId);
    const lines = draft.memories.slice(0, 2).map((memory) => memory.title);
    const starters = [...lines, `Coffee with ${draft.personName} soon?`].slice(0, 3);
    for (const text of starters) {
      if (text.trim()) {
        await this.db.runAsync('INSERT INTO starters (id, duckytin_id, text) VALUES (?, ?, ?)', createId(), personId, text);
      }
    }
    await this.noteContact(personId);
    await this.touchStreak();
    const latest = await this.getProfile();
    const award = await this.saveFeathers(
      awardFeathers(latest.feathers, plusFeatherAward(featherAwards.debrief, isPlusPlan(latest.plan))),
    );
    await this.startBoost('magnet');
    await this.clearDraft();
    await this.grantMysteryOpen('debrief');
    const unlocked = await this.evaluateRewards();
    return { ...award, personId, followUps: draft.followUps ?? [], unlocked };
  }

  async getFun() {
    const row = await this.db.getFirstAsync<{
      boost_until: string | null;
      boost_kind: string | null;
      quests_today: number;
      quests_day: string | null;
      chest_day: string | null;
      owned_decor: string | null;
      unlocked_rewards: string | null;
      equipped_look: string | null;
      pending_rewards: string | null;
      quests_completed: number | null;
      quest_run: number | null;
      plus_shields: number | null;
      plus_shield_month: string | null;
      plus_drop_month: string | null;
      shield_notice: string | null;
    }>(
      'SELECT boost_until, boost_kind, quests_today, quests_day, chest_day, owned_decor, unlocked_rewards, equipped_look, pending_rewards, quests_completed, quest_run, plus_shields, plus_shield_month, plus_drop_month, shield_notice FROM fun WHERE id = 1',
    );
    const unlockedRewards = mergeUnlocked(
      (row?.unlocked_rewards ?? '').split(',').filter((id) => id.length > 0),
      [],
    );
    let look: EquippedLook = DEFAULT_LOOK;
    if (row?.equipped_look) {
      try {
        look = sanitizeLook(JSON.parse(row.equipped_look) as Partial<EquippedLook>, unlockedRewards);
      } catch {
        look = sanitizeLook(DEFAULT_LOOK, unlockedRewards);
      }
    } else {
      look = sanitizeLook(DEFAULT_LOOK, unlockedRewards);
    }
    return {
      boostUntil: row?.boost_until ?? null,
      boostKind: row?.boost_kind ?? null,
      questsToday: row?.quests_today ?? 0,
      questsDay: row?.quests_day ?? null,
      chestDay: row?.chest_day ?? null,
      ownedDecor: (row?.owned_decor ?? '').split(',').filter((id) => id.length > 0),
      unlockedRewards,
      equippedLook: look,
      pendingRewards: (row?.pending_rewards ?? '').split(',').filter((id) => id.length > 0),
      questsCompleted: row?.quests_completed ?? 0,
      questRun: row?.quest_run ?? 0,
      plusShields: row?.plus_shields ?? 0,
      plusShieldMonth: row?.plus_shield_month ?? null,
      plusDropMonth: row?.plus_drop_month ?? null,
      shieldNotice: row?.shield_notice ?? null,
    };
  }

  private async countDoneQuests() {
    const row = await this.db.getFirstAsync<{ count: number }>("SELECT COUNT(*) as count FROM quests WHERE status = 'done'");
    return row?.count ?? 0;
  }

  async evaluateRewards(): Promise<RewardItem[]> {
    const profile = await this.getProfile();
    const fun = await this.getFun();
    const doneCount = await this.countDoneQuests();
    if (doneCount !== fun.questsCompleted) {
      await this.db.runAsync('UPDATE fun SET quests_completed = ? WHERE id = 1', doneCount);
    }
    const earned = newlyUnlocked(
      { questsCompleted: doneCount, questRun: fun.questRun, streakCount: profile.streakCount },
      fun.unlockedRewards,
      isPlusPlan(profile.plan),
    );
    if (earned.length === 0) {
      if (fun.unlockedRewards.join(',') !== starterUnlocked().join(',') && fun.unlockedRewards.length === 0) {
        await this.db.runAsync('UPDATE fun SET unlocked_rewards = ? WHERE id = 1', starterUnlocked().join(','));
      }
      return [];
    }
    const unlocked = mergeUnlocked(fun.unlockedRewards, earned);
    const pending = [...new Set([...fun.pendingRewards, ...earned.map((item) => item.id)])];
    await this.db.runAsync(
      'UPDATE fun SET unlocked_rewards = ?, pending_rewards = ? WHERE id = 1',
      unlocked.join(','),
      pending.join(','),
    );
    return earned;
  }

  async buyReward(id: string) {
    const item = rewardById(id);
    const profile = await this.getProfile();
    const fun = await this.getFun();
    if (!item) {
      return { ok: false as const, reason: 'missing' as const, feathers: profile.feathers };
    }
    if (fun.unlockedRewards.includes(id)) {
      return { ok: true as const, reason: null, feathers: profile.feathers };
    }
    if (item.plusOnly && !isPlusPlan(profile.plan)) {
      return { ok: false as const, reason: 'plus' as const, feathers: profile.feathers };
    }
    const spent = trySpendFeathers(profile.feathers, item.featherCost);
    if (!spent.ok) {
      return { ok: false as const, reason: 'short' as const, feathers: profile.feathers, shortfall: spent.shortfall };
    }
    const unlocked = mergeUnlocked(fun.unlockedRewards, [item]);
    await this.db.runAsync('UPDATE profile SET feathers = ? WHERE id = 1', spent.feathers);
    await this.db.runAsync('UPDATE fun SET unlocked_rewards = ? WHERE id = 1', unlocked.join(','));
    return { ok: true as const, reason: null, feathers: spent.feathers };
  }

  async equipReward(id: string) {
    const fun = await this.getFun();
    const look = equipItem(fun.equippedLook, id, fun.unlockedRewards);
    await this.db.runAsync('UPDATE fun SET equipped_look = ? WHERE id = 1', JSON.stringify(look));
    return look;
  }

  async clearPendingRewards() {
    await this.db.runAsync("UPDATE fun SET pending_rewards = '' WHERE id = 1");
  }

  async buyDecor(id: (typeof POND_DECOR)[number]['id']) {
    const profile = await this.getProfile();
    const fun = await this.getFun();
    if (fun.ownedDecor.includes(id)) {
      return { ok: true as const, feathers: profile.feathers };
    }
    const spent = trySpendFeathers(profile.feathers, decorCost(id));
    if (!spent.ok) {
      return spent;
    }
    await this.db.runAsync('UPDATE profile SET feathers = ? WHERE id = 1', spent.feathers);
    await this.db.runAsync('UPDATE fun SET owned_decor = ? WHERE id = 1', [...fun.ownedDecor, id].join(','));
    return { ok: true as const, feathers: spent.feathers };
  }

  private async boostAmount(base: number) {
    const fun = await this.getFun();
    const active = fun.boostKind === funConfig.boost && magnetActive(fun.boostUntil, Date.now());
    return boostedAmount(base, active);
  }

  private async awardBase(base: number) {
    const profile = await this.getProfile();
    return this.saveFeathers(awardFeathers(profile.feathers, await this.boostAmount(base)));
  }

  private async awardPlusEligible(base: number) {
    const profile = await this.getProfile();
    const boosted = await this.boostAmount(base);
    return this.saveFeathers(awardFeathers(profile.feathers, plusFeatherAward(boosted, isPlusPlan(profile.plan))));
  }

  async refreshPlusPerks(today = dayKey(new Date())) {
    const profile = await this.getProfile();
    const fun = await this.getFun();
    const plus = isPlusPlan(profile.plan);
    const shields = refillPlusShields(fun.plusShields, fun.plusShieldMonth, today, plus);
    await this.db.runAsync(
      'UPDATE fun SET plus_shields = ?, plus_shield_month = ? WHERE id = 1',
      shields.shields,
      shields.month,
    );
    const drop = monthlyPlusDrop(fun.unlockedRewards, today, fun.plusDropMonth, plus);
    if (drop.item) {
      const unlocked = mergeUnlocked(fun.unlockedRewards, [drop.item]);
      const pending = [...new Set([...fun.pendingRewards, drop.item.id])];
      await this.db.runAsync(
        'UPDATE fun SET unlocked_rewards = ?, pending_rewards = ?, plus_drop_month = ? WHERE id = 1',
        unlocked.join(','),
        pending.join(','),
        drop.month,
      );
    } else if (plus && drop.month) {
      await this.db.runAsync('UPDATE fun SET plus_drop_month = ? WHERE id = 1', drop.month);
    }
  }

  async clearShieldNotice() {
    await this.db.runAsync('UPDATE fun SET shield_notice = NULL WHERE id = 1');
  }

  private async startBoost(kind: 'magnet' | 'spark') {
    if (funConfig.boost !== kind) {
      return;
    }
    await this.db.runAsync('UPDATE fun SET boost_until = ?, boost_kind = ? WHERE id = 1', magnetUntil(Date.now()), kind);
  }

  async claimChest() {
    const today = dayKey(new Date());
    const fun = await this.getFun();
    const done = fun.questsDay === today ? fun.questsToday : 0;
    if (!chestReady(done, fun.chestDay, today)) {
      return null;
    }
    await this.db.runAsync('UPDATE fun SET chest_day = ? WHERE id = 1', today);
    return this.awardBase(CHEST_FEATHERS);
  }

  async updateMemory(id: string, title: string, detail: string) {
    await this.db.runAsync('UPDATE memories SET title = ?, detail = ? WHERE id = ?', title.trim(), detail.trim(), id);
  }

  async deleteMemory(id: string) {
    await this.db.runAsync('DELETE FROM memories WHERE id = ?', id);
  }

  /**
   * Remove one duckytin and every local row that belongs to them.
   * Pond counts read from the same tables, so a refresh shows the change immediately.
   */
  async deletePerson(id: string) {
    const person = await this.getPerson(id);
    if (!person) {
      return false;
    }
    const draft = await this.getDraft();
    await this.db.withTransactionAsync(async () => {
      for (const statement of deletePersonStatements) {
        await this.db.runAsync(statement, id);
      }
      if (draftMentionsPerson(draft, id)) {
        await this.db.runAsync('DELETE FROM draft WHERE id = 1');
      }
    });
    return true;
  }

  storeMode() {
    return this.store.mode;
  }

  async setLoreAskDay(day: string) {
    await this.db.runAsync('UPDATE profile SET lore_ask_day = ? WHERE id = 1', day);
  }

  async setNotifications(enabled: boolean) {
    await this.db.runAsync("UPDATE profile SET notifications = ?, stage = 'home', onboarded = 1 WHERE id = 1", enabled ? 1 : 0);
  }

  async setMicAsked() {
    await this.db.runAsync('UPDATE profile SET mic_asked = 1 WHERE id = 1');
  }

  async setDebriefAiConsent(consent: number) {
    await this.db.runAsync('UPDATE profile SET debrief_ai_consent = ? WHERE id = 1', consent);
  }

  async setRest(on: boolean) {
    if (on) {
      await this.db.runAsync('UPDATE profile SET rest_mode = 1 WHERE id = 1');
      return;
    }
    const today = dayKey(new Date());
    await this.db.runAsync('UPDATE profile SET rest_mode = 0, last_action_day = ? WHERE id = 1', today);
  }

  async purchasePack(): Promise<PurchaseResult> {
    const result = await this.store.purchasePack();
    if (result.ok && result.packGranted > 0) {
      await this.db.runAsync('UPDATE profile SET pack_spots = pack_spots + ? WHERE id = 1', result.packGranted);
    }
    return result;
  }

  async subscribeMonthly(): Promise<PurchaseResult> {
    const before = await this.getProfile();
    if (before.plan === 'monthly') {
      await this.refreshMonthlySpots();
      return {
        ok: true,
        mode: this.store.mode,
        action: 'monthly',
        plan: 'monthly',
        packGranted: 0,
        message: purchaseMessages.monthlyAlready,
      };
    }
    const result = await this.store.purchaseMonthly();
    if (!result.ok) {
      return result;
    }
    await this.applyStorePlan('monthly');
    await this.refreshPlusPerks();
    await this.evaluateRewards();
    return result;
  }

  async restorePurchases(): Promise<PurchaseResult> {
    const result = await this.store.restore();
    if (result.ok && this.store.mode === 'revenuecat') {
      await this.applyStorePlan(result.plan);
    }
    return result;
  }

  /**
   * Refresh the monthly plan from the store. A lapse only drops the plan.
   * People, memories, pack spots, and Debrief stay on this phone.
   */
  async syncEntitlements() {
    if (this.store.mode === 'revenuecat') {
      const snapshot = await this.store.sync();
      if (snapshot) {
        await this.applyStorePlan(snapshot.plan);
      }
    }
    await this.refreshMonthlySpots();
    await this.refreshPlusPerks();
  }

  /** Keep monthly at 25 spots, plus 5 for each later month. Never stack a second subscribe. */
  async refreshMonthlySpots(today = dayKey(new Date())) {
    const profile = await this.getProfile();
    if (profile.plan !== 'monthly') {
      return;
    }
    const started = profile.monthlyStartedDay ?? today;
    const bonuses = monthlyBonusSpots(started, today);
    await this.db.runAsync(
      'UPDATE profile SET monthly_started_day = ?, monthly_bonuses = ? WHERE id = 1',
      started,
      bonuses,
    );
  }

  private async applyStorePlan(plan: 'free' | 'monthly') {
    const profile = await this.getProfile();
    if (plan === 'monthly') {
      const today = dayKey(new Date());
      const started = profile.monthlyStartedDay ?? today;
      await this.db.runAsync(
        "UPDATE profile SET plan = 'monthly', monthly_started_day = ?, monthly_bonuses = ? WHERE id = 1",
        started,
        monthlyBonusSpots(started, today),
      );
      return;
    }
    if (profile.plan === 'monthly') {
      // A lapse only drops Plus perks. Closet items already earned stay on this phone.
      await this.db.runAsync("UPDATE profile SET plan = 'free' WHERE id = 1");
    }
  }

  async exportJson() {
    const file = buildBackup(
      {
        profile: await this.getProfile(),
        duckytins: await this.listPeople(),
        memories: await this.listAllMemories(),
        quests: await this.listQuests(),
        starters: await this.listAllStarters(),
      },
      new Date().toISOString(),
    );
    return serializeBackup(file);
  }

  async replaceWithBackup(file: BackupFile) {
    const profile = file.profile;
    await this.db.withTransactionAsync(async () => {
      await this.db.execAsync(`
        DELETE FROM draft;
        DELETE FROM starters;
        DELETE FROM quests;
        DELETE FROM memories;
        DELETE FROM duckytins;
        DELETE FROM profile;
      `);
      await this.db.runAsync(
        `INSERT INTO profile (
           id, stage, onboarded, feathers, streak_count, streak_freezes, last_action_day, rest_mode,
           notifications, mic_asked, ring_progress, spark_day, pending_name, pending_group, plan,
           pack_spots, monthly_bonuses, monthly_started_day, party_hat, look, gift_claimed, lore_ask_day, debrief_ai_consent
         ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        profile.stage,
        profile.onboarded ? 1 : 0,
        profile.feathers,
        profile.streakCount,
        profile.streakFreezes,
        profile.lastActionDay,
        profile.restMode ? 1 : 0,
        profile.notifications ? 1 : 0,
        profile.micAsked ? 1 : 0,
        profile.ringProgress,
        profile.sparkDay,
        profile.pendingName,
        profile.pendingGroup,
        profile.plan,
        profile.packSpots,
        profile.monthlyBonuses,
        profile.monthlyStartedDay ?? null,
        profile.partyHat ? 1 : 0,
        profile.look,
        profile.giftClaimed ? 1 : 0,
        profile.loreAskDay,
        profile.debriefAiConsent ?? 0,
      );
      for (const person of file.duckytins) {
        await this.db.runAsync(
          `INSERT INTO duckytins (id, name, group_name, hearts, quests_completed, last_contact_at, energy, created_at, reach_out_count)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          person.id,
          person.name,
          person.groupName,
          person.hearts,
          person.questsCompleted,
          person.lastContactAt,
          person.energy,
          person.createdAt,
          person.reachOutCount ?? 0,
        );
      }
      for (const memory of file.memories) {
        await this.db.runAsync(
          `INSERT INTO memories (id, duckytin_id, kind, title, detail, source, about_date, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          memory.id,
          memory.duckytinId,
          memory.kind,
          memory.title,
          memory.detail,
          memory.source || 'note',
          memory.aboutDate,
          memory.createdAt,
        );
      }
      for (const quest of file.quests) {
        await this.db.runAsync(
          `INSERT INTO quests (id, duckytin_id, title, source_line, energy_minutes, status, feathers, due_at, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          quest.id,
          quest.duckytinId,
          quest.title,
          quest.sourceLine,
          quest.energyMinutes,
          quest.status,
          quest.feathers,
          quest.dueAt,
          quest.createdAt,
        );
      }
      for (const starter of file.starters) {
        await this.db.runAsync('INSERT INTO starters (id, duckytin_id, text) VALUES (?, ?, ?)', starter.id, starter.duckytinId, starter.text);
      }
    });
  }

  async deleteEverything() {
    await this.db.execAsync(`
      DELETE FROM draft;
      DELETE FROM starters;
      DELETE FROM quests;
      DELETE FROM memories;
      DELETE FROM duckytins;
      DELETE FROM profile;
      INSERT INTO profile (id) VALUES (1);
      DELETE FROM fun;
      INSERT INTO fun (id) VALUES (1);
      DELETE FROM postcards;
      DELETE FROM redesign;
      INSERT INTO redesign (id) VALUES (1);
    `);
  }

  async setLook(look: string) {
    await this.db.runAsync('UPDATE profile SET look = ? WHERE id = 1', look);
  }

  async getRedesign() {
    const row = await this.db.getFirstAsync<{
      morning_person_id: string | null;
      morning_day: string | null;
      send_person_id: string | null;
      send_started_at: string | null;
      send_via_app: number;
      send_completed_day: string | null;
      reply_person_id: string | null;
      reply_note: string | null;
      growth_stage: number;
    }>('SELECT * FROM redesign WHERE id = 1');
    return {
      morningPersonId: row?.morning_person_id ?? null,
      morningDay: row?.morning_day ?? null,
      sendPersonId: row?.send_person_id ?? null,
      sendStartedAt: row?.send_started_at ?? null,
      sendViaApp: row?.send_via_app === 1,
      sendCompletedDay: row?.send_completed_day ?? null,
      replyPersonId: row?.reply_person_id ?? null,
      replyNote: row?.reply_note ?? null,
      growthStage: row?.growth_stage ?? 3,
    };
  }

  private async requireExistingPerson(personId: string) {
    const person = await this.getPerson(personId);
    return requirePersonId(personId, Boolean(person));
  }

  async holdMorningPerson(personId: string, day: string) {
    const id = await this.requireExistingPerson(personId);
    await this.db.runAsync('UPDATE redesign SET morning_person_id = ?, morning_day = ? WHERE id = 1', id, day);
  }

  async markSendOpened(personId: string) {
    const id = await this.requireExistingPerson(personId);
    await this.db.runAsync(
      'UPDATE redesign SET send_person_id = ?, send_started_at = ?, send_via_app = 1 WHERE id = 1',
      id,
      new Date().toISOString(),
    );
  }

  async completeMorningSend(personId: string) {
    const id = await this.requireExistingPerson(personId);
    const today = dayKey(new Date());
    const state = await this.getRedesign();
    if (morningSendAlreadyCounted({ personId: id, today, sendPersonId: state.sendPersonId, sendCompletedDay: state.sendCompletedDay })) {
      return null;
    }
    personId = id;
    await this.noteContact(personId);
    await this.touchStreak();
    const award = await this.awardBase(featherAwards.quest);
    await this.db.runAsync(
      'UPDATE redesign SET send_completed_day = ?, send_person_id = ?, send_started_at = NULL, send_via_app = 0 WHERE id = 1',
      today,
      personId,
    );
    await this.grantMysteryOpen('quest');
    const unlocked = await this.evaluateRewards();
    return { ...award, unlocked };
  }

  async saveThought(personId: string, text: string) {
    const id = await this.requireExistingPerson(personId);
    const trimmed = requireThought(text);
    await this.db.runAsync(
      `INSERT INTO memories (id, duckytin_id, kind, title, detail, source, about_date, created_at)
       VALUES (?, ?, 'note', ?, ?, 'thought', NULL, ?)`,
      createId(),
      id,
      trimmed.slice(0, 80),
      trimmed,
      new Date().toISOString(),
    );
  }

  async savePostcard(personId: string, note: string, stage: number) {
    const person = await this.requireExistingPerson(personId);
    const id = createId();
    const safeStage = nextGrowthStage(stage);
    await this.db.runAsync(
      `INSERT INTO postcards (id, duckytin_id, note, stage, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      id,
      person,
      note.trim(),
      safeStage,
      postcardStatusAfterSave(),
      new Date().toISOString(),
    );
    await this.noteContact(person);
    return id;
  }

  async setGrowthStage(stage: number) {
    const state = await this.getRedesign();
    const next = nextGrowthStage(state.growthStage);
    if (stage !== next) {
      return next;
    }
    await this.db.runAsync('UPDATE redesign SET growth_stage = ? WHERE id = 1', next);
    return next;
  }

  private async mysteryState(now = new Date()) {
    const day = mysteryDayKey(now);
    const row = await this.db.getFirstAsync<{
      mystery_day: string | null;
      mystery_used: number | null;
      mystery_bonus: number | null;
      mystery_debrief_day: string | null;
      mystery_quest_day: string | null;
      mystery_prize: string | null;
      mystery_dry: number | null;
    }>('SELECT mystery_day, mystery_used, mystery_bonus, mystery_debrief_day, mystery_quest_day, mystery_prize, mystery_dry FROM fun WHERE id = 1');
    if (row?.mystery_day !== day) {
      await this.db.runAsync(
        'UPDATE fun SET mystery_day = ?, mystery_used = 0, mystery_bonus = 0, mystery_debrief_day = NULL, mystery_quest_day = NULL WHERE id = 1',
        day,
      );
      return {
        day,
        used: 0,
        bonus: 0,
        debriefDay: null as string | null,
        questDay: null as string | null,
        prize: null as MysteryPrize | null,
        dry: row?.mystery_dry ?? 0,
      };
    }
    let prize: MysteryPrize | null = null;
    if (row.mystery_prize) {
      try {
        prize = JSON.parse(row.mystery_prize) as MysteryPrize;
      } catch {
        prize = null;
      }
    }
    return {
      day,
      used: row.mystery_used ?? 0,
      bonus: row.mystery_bonus ?? 0,
      debriefDay: row.mystery_debrief_day,
      questDay: row.mystery_quest_day,
      prize,
      dry: row.mystery_dry ?? 0,
    };
  }

  async getMystery() {
    const state = await this.mysteryState();
    const profile = await this.getProfile();
    return {
      cost: MYSTERY_BOX_COST,
      opensLeft: opensLeft(state.used, state.bonus, isPlusPlan(profile.plan)),
      feathers: profile.feathers,
      prize: state.prize,
    };
  }

  async grantMysteryOpen(source: 'debrief' | 'quest') {
    const state = await this.mysteryState();
    const column = source === 'debrief' ? 'mystery_debrief_day' : 'mystery_quest_day';
    const already = source === 'debrief' ? state.debriefDay : state.questDay;
    if (already === state.day) {
      return;
    }
    await this.db.runAsync(`UPDATE fun SET mystery_bonus = ?, ${column} = ? WHERE id = 1`, state.bonus + 1, state.day);
  }

  async openMysteryBox(rolls?: { kindRoll: number; itemRoll: number }) {
    const profile = await this.getProfile();
    const fun = await this.getFun();
    const state = await this.mysteryState();
    const left = opensLeft(state.used, state.bonus, isPlusPlan(profile.plan));
    if (left <= 0) {
      return { ok: false as const, reason: 'out-of-opens' as const, feathers: profile.feathers, opensLeft: 0, prize: null };
    }
    const spent = trySpendFeathers(profile.feathers, MYSTERY_BOX_COST);
    if (!spent.ok) {
      return { ok: false as const, reason: 'short' as const, feathers: profile.feathers, opensLeft: left, prize: null, shortfall: spent.shortfall };
    }
    const prize = rollMysteryPrize({
      kindRoll: rolls?.kindRoll ?? Math.random(),
      itemRoll: rolls?.itemRoll ?? Math.random(),
      ownedRewards: fun.unlockedRewards,
      ownedDecor: fun.ownedDecor,
      isPlus: isPlusPlan(profile.plan),
      dry: state.dry,
    });
    await this.db.runAsync('UPDATE profile SET feathers = ? WHERE id = 1', spent.feathers);
    if (prize.rewardId && !prize.duplicate) {
      const item = rewardById(prize.rewardId);
      if (item) {
        const unlocked = mergeUnlocked(fun.unlockedRewards, [item]);
        await this.db.runAsync('UPDATE fun SET unlocked_rewards = ? WHERE id = 1', unlocked.join(','));
      }
    }
    if (prize.decorId && !fun.ownedDecor.includes(prize.decorId)) {
      await this.db.runAsync('UPDATE fun SET owned_decor = ? WHERE id = 1', [...fun.ownedDecor, prize.decorId].join(','));
    }
    if (prize.feathers > 0) {
      const latest = await this.getProfile();
      await this.saveFeathers(awardFeathers(latest.feathers, prize.feathers));
    }
    await this.db.runAsync(
      'UPDATE fun SET mystery_used = ?, mystery_prize = ?, mystery_dry = ? WHERE id = 1',
      state.used + 1,
      JSON.stringify(prize),
      prize.kind === 'rare' ? 0 : state.dry + 1,
    );
    const after = await this.getProfile();
    return {
      ok: true as const,
      reason: null,
      feathers: after.feathers,
      opensLeft: opensLeft(state.used + 1, state.bonus, isPlusPlan(after.plan)),
      prize,
    };
  }

  async getRewardStacks() {
    const row = await this.db.getFirstAsync<{ reward_stacks: string | null }>('SELECT reward_stacks FROM fun WHERE id = 1');
    try {
      const parsed = JSON.parse(row?.reward_stacks || '{}') as Record<string, number>;
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }

  async resolveMysteryDuplicate(choice: 'stack' | 'feathers') {
    const state = await this.mysteryState();
    const prize = state.prize;
    if (!prize?.duplicate || !prize.rewardId || prize.choice) {
      return prize;
    }
    if (choice === 'stack') {
      const stacks = await this.getRewardStacks();
      const next = { ...stacks, [prize.rewardId]: Math.max(1, stacks[prize.rewardId] ?? 1) + 1 };
      await this.db.runAsync('UPDATE fun SET reward_stacks = ? WHERE id = 1', JSON.stringify(next));
    } else {
      const profile = await this.getProfile();
      await this.saveFeathers(awardFeathers(profile.feathers, 15));
    }
    const resolved = { ...prize, choice, feathers: choice === 'feathers' ? 15 : 0 };
    await this.db.runAsync('UPDATE fun SET mystery_prize = ? WHERE id = 1', JSON.stringify(resolved));
    return resolved;
  }

  async listPostcards() {
    return await this.db.getAllAsync<{
      id: string;
      duckytinId: string;
      note: string;
      stage: number;
      status: string;
      createdAt: string;
    }>(
      `SELECT id, duckytin_id as duckytinId, note, stage, status, created_at as createdAt
       FROM postcards ORDER BY created_at DESC`,
    );
  }

  async unequipSlot(slot: 'hat' | 'accessory' | 'shoes' | 'wings' | 'background') {
    const fun = await this.getFun();
    const look = slot === 'background' ? { ...fun.equippedLook, background: 'quiet-white' } : { ...fun.equippedLook, [slot]: null };
    await this.db.runAsync('UPDATE fun SET equipped_look = ? WHERE id = 1', JSON.stringify(look));
    return look;
  }

  async memoryCount() {
    const row = await this.db.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM memories');
    return row?.count ?? 0;
  }

  async claimGift() {
    const profile = await this.getProfile();
    if (profile.giftClaimed || await this.memoryCount() < 3) {
      return null;
    }
    await this.db.runAsync('UPDATE profile SET gift_claimed = 1 WHERE id = 1');
    return await this.saveFeathers(awardFeathers(profile.feathers, 30));
  }
}
