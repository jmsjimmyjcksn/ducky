/**
 * Public legal and support URLs. Leave a value empty until the live page is published.
 * Screens read these instead of hard-coding addresses.
 */
export const legalLinks = {
  privacyPolicy: '',
  termsOfUse: '',
  support: '',
} as const;

export type LegalLinkKey = keyof typeof legalLinks;

export function publishedLegalUrl(url: string): string | null {
  const trimmed = url.trim();
  if (trimmed.startsWith('https://')) {
    return trimmed;
  }
  return null;
}
