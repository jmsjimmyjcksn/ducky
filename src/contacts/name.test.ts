import assert from 'node:assert/strict';
import { test } from 'node:test';

import { canPickIntoFlock, contactDisplayName } from './name.ts';

test('a contact name joins the given and family names', () => {
  assert.equal(contactDisplayName('Sam', 'Rivera'), 'Sam Rivera');
  assert.equal(contactDisplayName('  Mom ', ''), 'Mom');
  assert.equal(contactDisplayName(null, null), '');
});

test('the free spot limit blocks another pick when the flock is full', () => {
  assert.equal(canPickIntoFlock(4, 5), true);
  assert.equal(canPickIntoFlock(5, 5), false);
});
