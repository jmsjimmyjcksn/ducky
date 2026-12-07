import { Contact } from 'expo-contacts';

import { contactDisplayName, type PickResult } from '@/contacts/name';

export type { PickResult };

export async function pickContact(): Promise<PickResult> {
  try {
    const contact = await Contact.presentPicker();
    if (!contact) {
      return { status: 'cancelled' };
    }
    const name = contactDisplayName(await contact.getGivenName(), await contact.getFamilyName());
    if (!name) {
      return { status: 'cancelled' };
    }
    return { status: 'picked', name };
  } catch {
    return { status: 'denied' };
  }
}
