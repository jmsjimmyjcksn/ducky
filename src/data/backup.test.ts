import assert from 'node:assert/strict';
import { test } from 'node:test';

import { spotLimit } from '../game/rules.ts';
import { buildBackup, entitlementAllowsCount, parseBackup, serializeBackup, type BackupFile } from './backup.ts';

function file(people: number, plan: 'free' | 'monthly' = 'free'): BackupFile {
  return buildBackup(
    {
      profile: {
        stage: 'home',
        onboarded: true,
        feathers: 50,
        streakCount: 1,
        streakFreezes: 2,
        lastActionDay: '2026-12-07',
        restMode: false,
        notifications: true,
        micAsked: true,
        ringProgress: 1,
        sparkDay: null,
        pendingName: '',
        pendingGroup: 'Friend',
        plan,
        packSpots: 0,
        monthlyBonuses: 0,
        partyHat: false,
        look: 'none',
        giftClaimed: false,
      },
      duckytins: Array.from({ length: people }, (_, index) => ({
        id: `p${index}`,
        name: `Sam ${index}`,
        groupName: 'Friend',
        hearts: 1,
        questsCompleted: 0,
        lastContactAt: null,
        energy: 'Low',
        createdAt: '2026-12-01T00:00:00.000Z',
      })),
      memories: [],
      quests:
        people > 0
          ? [
              {
                id: 'q1',
                duckytinId: 'p0',
                title: 'Say hi',
                sourceLine: 'You said hi',
                energyMinutes: 2,
                status: 'open' as const,
                feathers: 20,
                dueAt: null,
                createdAt: '2026-12-01T00:00:00.000Z',
              },
            ]
          : [],
      starters: [],
    },
    '2026-12-07T12:00:00.000Z',
  );
}

test('a backup round-trips and keeps the quest list', () => {
  const parsed = parseBackup(serializeBackup(file(1)));
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.file.quests[0]?.title, 'Say hi');
    assert.equal(parsed.file.profile.feathers, 50);
  }
});

test('plain text and a future version are refused', () => {
  assert.equal(parseBackup('hello').issue, 'unreadable');
  assert.equal(parseBackup(JSON.stringify({ version: 2 })).issue, 'unknown-version');
});

test('a memory for a missing person is refused', () => {
  const backup = file(1);
  backup.memories.push({
    id: 'm1',
    duckytinId: 'missing',
    kind: 'family',
    title: 'Sister',
    detail: 'Lives nearby',
    createdAt: '2026-12-01T00:00:00.000Z',
  });
  assert.equal(parseBackup(serializeBackup(backup)).issue, 'incomplete');
});

test('the free spot limit blocks a sixth person, and a pack or monthly plan can hold more', () => {
  assert.equal(parseBackup(serializeBackup(file(5))).ok, true);
  assert.equal(parseBackup(serializeBackup(file(6))).issue, 'over-spots');
  const packed = file(10);
  packed.profile.packSpots = 5;
  assert.equal(parseBackup(serializeBackup(packed)).ok, true);
  assert.equal(parseBackup(serializeBackup(file(25, 'monthly'))).ok, true);
  assert.equal(parseBackup(serializeBackup(file(26, 'monthly'))).issue, 'over-spots');
});

test('backup spots use the same limits as the game rules', () => {
  const samples = [
    { plan: 'free' as const, packSpots: 0, monthlyBonuses: 0 },
    { plan: 'free' as const, packSpots: 5, monthlyBonuses: 0 },
    { plan: 'monthly' as const, packSpots: 0, monthlyBonuses: 5 },
    { plan: 'monthly' as const, packSpots: 10, monthlyBonuses: 2 },
  ];
  for (const state of samples) {
    const limit = spotLimit(state);
    assert.equal(entitlementAllowsCount(limit, state), true);
    assert.equal(entitlementAllowsCount(limit + 1, state), false);
  }
});
