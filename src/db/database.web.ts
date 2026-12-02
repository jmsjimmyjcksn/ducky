/** Same file name as the native module. Web does not open SQLite. */
export const DATABASE_NAME = 'ducktin.db';

export function openDatabase(): null {
  return null;
}
