import * as SQLite from 'expo-sqlite';

/** On-device database file. */
export const DATABASE_NAME = 'ducktin.db';

let opening: Promise<SQLite.SQLiteDatabase> | null = null;

/** Opens the local database. Async so the web worker can finish loading. */
export function openDatabaseAsync(): Promise<SQLite.SQLiteDatabase> {
  if (!opening) {
    opening = SQLite.openDatabaseAsync(DATABASE_NAME);
  }
  return opening;
}
