export type PickResult = { status: 'picked'; name: string } | { status: 'cancelled' } | { status: 'denied' } | { status: 'unavailable' };

export function contactDisplayName(given: string | null | undefined, family: string | null | undefined): string {
  return [given, family]
    .map((part) => part?.trim() ?? '')
    .filter((part) => part.length > 0)
    .join(' ');
}

export function canPickIntoFlock(used: number, limit: number): boolean {
  return used < limit;
}
