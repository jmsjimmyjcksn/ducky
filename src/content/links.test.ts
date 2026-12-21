import assert from 'node:assert/strict';
import { test } from 'node:test';

import { legalLinks, publishedLegalUrl } from './links.ts';

test('legal links point at the live Ducktin Legal and Support pages', () => {
  assert.equal(legalLinks.home, 'https://ducktin-legal.apps.grok.bot');
  assert.equal(legalLinks.privacyPolicy, 'https://ducktin-legal.apps.grok.bot/privacy');
  assert.equal(legalLinks.termsOfUse, 'https://ducktin-legal.apps.grok.bot/terms');
  assert.equal(legalLinks.support, 'https://ducktin-legal.apps.grok.bot/support');
  assert.equal(publishedLegalUrl(legalLinks.home), legalLinks.home);
  assert.equal(publishedLegalUrl(legalLinks.privacyPolicy), legalLinks.privacyPolicy);
  assert.equal(publishedLegalUrl(''), null);
  assert.equal(publishedLegalUrl('http://example.com/privacy'), null);
});
