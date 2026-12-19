import assert from 'node:assert/strict';
import { test } from 'node:test';

import { legalLinks, publishedLegalUrl } from './links.ts';

test('legal links stay centralized and unpublished until live https URLs are set', () => {
  assert.equal(typeof legalLinks.privacyPolicy, 'string');
  assert.equal(typeof legalLinks.termsOfUse, 'string');
  assert.equal(typeof legalLinks.support, 'string');
  assert.equal(publishedLegalUrl(''), null);
  assert.equal(publishedLegalUrl('http://example.com/privacy'), null);
  assert.equal(publishedLegalUrl('https://ducktin.example/privacy'), 'https://ducktin.example/privacy');
});
