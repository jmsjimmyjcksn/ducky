/**
 * Local SQLite rules. Ducktin has no server. These guards keep writes
 * tied to a real person and stop the app from inventing rewards.
 */

export function requirePersonId(personId: string | null | undefined, exists: boolean): string {
  const id = personId?.trim() ?? '';
  if (!id || !exists) {
    throw new Error('That person is not on this phone.');
  }
  return id;
}

export function requireThought(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) {
    throw new Error('A thought needs words before Ducky can file it.');
  }
  return trimmed;
}

export function morningSendAlreadyCounted(input: {
  personId: string;
  today: string;
  sendPersonId: string | null;
  sendCompletedDay: string | null;
}): boolean {
  return input.sendCompletedDay === input.today && input.sendPersonId === input.personId;
}

export function postcardStatusAfterSave(): 'sent' {
  return 'sent';
}

export function canMarkPostcardReturned(hostedLink: string | null): boolean {
  return Boolean(hostedLink);
}
