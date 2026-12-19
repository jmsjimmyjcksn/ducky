import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';

import { deletePersonStatements, draftMentionsPerson } from './delete-person.ts';

test('deleting one duckytin removes that person and their memories, quests, and starters', () => {
  const db = new DatabaseSync(':memory:');
  db.exec(`
    CREATE TABLE duckytins (id TEXT PRIMARY KEY, name TEXT NOT NULL);
    CREATE TABLE memories (id TEXT PRIMARY KEY, duckytin_id TEXT NOT NULL);
    CREATE TABLE quests (id TEXT PRIMARY KEY, duckytin_id TEXT NOT NULL);
    CREATE TABLE starters (id TEXT PRIMARY KEY, duckytin_id TEXT NOT NULL);
    INSERT INTO duckytins (id, name) VALUES ('keep', 'Sam'), ('gone', 'Alex');
    INSERT INTO memories (id, duckytin_id) VALUES ('m1', 'keep'), ('m2', 'gone');
    INSERT INTO quests (id, duckytin_id) VALUES ('q1', 'keep'), ('q2', 'gone');
    INSERT INTO starters (id, duckytin_id) VALUES ('s1', 'keep'), ('s2', 'gone');
  `);

  for (const statement of deletePersonStatements) {
    db.prepare(statement).run('gone');
  }

  assert.deepEqual(
    db.prepare('SELECT id FROM duckytins ORDER BY id').all().map((row) => row.id),
    ['keep'],
  );
  assert.deepEqual(
    db.prepare('SELECT id FROM memories').all().map((row) => row.id),
    ['m1'],
  );
  assert.deepEqual(
    db.prepare('SELECT id FROM quests').all().map((row) => row.id),
    ['q1'],
  );
  assert.deepEqual(
    db.prepare('SELECT id FROM starters').all().map((row) => row.id),
    ['s1'],
  );
});

test('a draft is cleared only when it belongs to the deleted duckytin', () => {
  assert.equal(draftMentionsPerson(null, 'gone'), false);
  assert.equal(draftMentionsPerson({ personId: 'keep', captures: [] }, 'gone'), false);
  assert.equal(draftMentionsPerson({ personId: 'gone' }, 'gone'), true);
  assert.equal(draftMentionsPerson({ personId: 'keep', captures: [{ personId: 'gone' }] }, 'gone'), true);
});
