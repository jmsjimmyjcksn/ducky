import * as SQLite from 'expo-sqlite';

/** On-device database file. This skeleton creates no tables. */
export const DATABASE_NAME = 'ducktin.db';

let database: SQLite.SQLiteDatabase | null = null;

/** Opens the local SQLite database. */
export function openDatabase(): SQLite.SQLiteDatabase | null {
  if (!database) {
    database = SQLite.openDatabaseSync(DATABASE_NAME);
  }

  return database;
}
