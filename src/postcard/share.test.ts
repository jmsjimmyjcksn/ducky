import assert from 'node:assert/strict';
import { test } from 'node:test';

import { POSTCARD_LINK_HOST, postcardShareText } from './share.ts';

test('postcard links are not hosted in this build', () => {
  assert.equal(POSTCARD_LINK_HOST, null);
  assert.equal(postcardShareText('Miss you', 'Sam'), 'Hey Sam, Ducky sent you a postcard: Miss you');
  assert.equal(postcardShareText('Miss you', 'Riley').includes('Sam'), false);
  assert.equal(postcardShareText('Miss you', 'Sam').includes('http'), false);
  assert.match(postcardShareText('Miss you', 'Sam'), /Hey Sam/);
});
