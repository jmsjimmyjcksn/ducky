import assert from 'node:assert/strict';
import { test } from 'node:test';

import { parseRemoteVersionConfig, decideUpdate } from './policy.ts';
import { fetchVersionConfig } from './remote.ts';
import { compareSemver, parseSemver } from './semver.ts';

const config = {
  ios: {
    minVersion: '1.0.0',
    recommendedVersion: '1.2.0',
    storeUrl: 'https://apps.apple.com/app/ducktin',
  },
};

test('semver parses dotted versions and compares equal, older, and newer builds', () => {
  assert.deepEqual(parseSemver('1.0.0'), { major: 1, minor: 0, patch: 0 });
  assert.equal(compareSemver('1.0.0', '1.0.0'), 0);
  assert.ok((compareSemver('1.0.0', '1.0.1') ?? 0) < 0);
  assert.ok((compareSemver('1.2.0', '1.1.9') ?? 0) > 0);
  assert.ok((compareSemver('2.0.0', '1.9.9') ?? 0) > 0);
  assert.equal(compareSemver('nope', '1.0.0'), null);
});

test('equal or newer installed versions need no update', () => {
  assert.equal(decideUpdate({ installed: '1.2.0', config, dismissedRecommended: null }).kind, 'none');
  assert.equal(decideUpdate({ installed: '1.3.0', config, dismissedRecommended: null }).kind, 'none');
});

test('installed below recommended and at least minVersion is a soft nudge', () => {
  const decision = decideUpdate({ installed: '1.1.0', config, dismissedRecommended: null });
  assert.equal(decision.kind, 'soft');
  if (decision.kind === 'soft') {
    assert.equal(decision.recommendedVersion, '1.2.0');
    assert.equal(decision.storeUrl, config.ios.storeUrl);
  }
});

test('a dismissed recommended version does not nag again until that recommendation changes', () => {
  assert.equal(decideUpdate({ installed: '1.1.0', config, dismissedRecommended: '1.2.0' }).kind, 'none');
  const next = {
    ios: { ...config.ios, recommendedVersion: '1.3.0' },
  };
  assert.equal(decideUpdate({ installed: '1.1.0', config: next, dismissedRecommended: '1.2.0' }).kind, 'soft');
});

test('installed below minVersion is a hard gate', () => {
  const decision = decideUpdate({ installed: '0.9.0', config, dismissedRecommended: '1.2.0' });
  assert.equal(decision.kind, 'hard');
  if (decision.kind === 'hard') {
    assert.equal(decision.minVersion, '1.0.0');
  }
});

test('missing or invalid remote config fails open', () => {
  assert.equal(decideUpdate({ installed: '0.1.0', config: null, dismissedRecommended: null }).kind, 'none');
  assert.equal(parseRemoteVersionConfig({ ios: { minVersion: 1 } }), null);
  assert.equal(decideUpdate({ installed: 'bad', config, dismissedRecommended: null }).kind, 'none');
});

test('version fetch fails open on network error, non-200, timeout, and bad JSON', async () => {
  assert.equal(
    await fetchVersionConfig(async () => {
      throw new Error('offline');
    }),
    null,
  );
  assert.equal(
    await fetchVersionConfig(async () => ({
      ok: false,
      status: 404,
      json: async () => config,
    })),
    null,
  );
  assert.equal(
    await fetchVersionConfig(
      async (_url, init) =>
        await new Promise((_, reject) => {
          init?.signal?.addEventListener('abort', () => reject(new Error('aborted')));
        }),
      20,
    ),
    null,
  );
  assert.equal(
    await fetchVersionConfig(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ nope: true }),
    })),
    null,
  );
  const loaded = await fetchVersionConfig(async () => ({
    ok: true,
    status: 200,
    json: async () => config,
  }));
  assert.deepEqual(loaded, config);
});
