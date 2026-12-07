import type { PickResult } from '@/contacts/name';

export type { PickResult };

export async function pickContact(): Promise<PickResult> {
  return { status: 'unavailable' };
}
