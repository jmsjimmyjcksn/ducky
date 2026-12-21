/** Child rows that belong to one duckytin in local SQLite. */
export const deletePersonStatements = [
  'DELETE FROM memories WHERE duckytin_id = ?',
  'DELETE FROM quests WHERE duckytin_id = ?',
  'DELETE FROM starters WHERE duckytin_id = ?',
  'DELETE FROM duckytins WHERE id = ?',
] as const;

export function draftMentionsPerson(
  draft: { personId: string | null; captures?: { personId: string | null }[] } | null,
  personId: string,
): boolean {
  if (!draft) {
    return false;
  }
  if (draft.personId === personId) {
    return true;
  }
  return Boolean(draft.captures?.some((capture) => capture.personId === personId));
}
