/**
 * Public legal and support URLs. Screens read these instead of hard-coding addresses.
 */
export const legalLinks = {
  home: 'https://ducktin-legal.apps.grok.bot',
  privacyPolicy: 'https://ducktin-legal.apps.grok.bot/privacy',
  termsOfUse: 'https://ducktin-legal.apps.grok.bot/terms',
  support: 'https://ducktin-legal.apps.grok.bot/support',
} as const;

export type LegalLinkKey = keyof typeof legalLinks;

export function publishedLegalUrl(url: string): string | null {
  const trimmed = url.trim();
  if (trimmed.startsWith('https://')) {
    return trimmed;
  }
  return null;
}
