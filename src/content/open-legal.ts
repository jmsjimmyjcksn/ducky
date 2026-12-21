import * as Linking from 'expo-linking';

import { publishedLegalUrl } from '@/content/links';

/** Opens a published https legal URL. Returns false when the live page is not set yet. */
export async function openLegalUrl(url: string): Promise<boolean> {
  const published = publishedLegalUrl(url);
  if (!published) {
    return false;
  }
  await Linking.openURL(published);
  return true;
}
