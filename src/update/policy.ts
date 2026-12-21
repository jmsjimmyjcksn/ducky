import { DEFAULT_STORE_URL, type RemoteVersionConfig } from './config';
import { compareSemver } from './semver';

export type UpdateDecision =
  | { kind: 'none' }
  | { kind: 'soft'; recommendedVersion: string; storeUrl: string }
  | { kind: 'hard'; minVersion: string; storeUrl: string };

export function parseRemoteVersionConfig(raw: unknown): RemoteVersionConfig | null {
  if (!raw || typeof raw !== 'object') {
    return null;
  }
  const ios = (raw as { ios?: unknown }).ios;
  if (!ios || typeof ios !== 'object') {
    return null;
  }
  const record = ios as { minVersion?: unknown; recommendedVersion?: unknown; storeUrl?: unknown };
  if (typeof record.minVersion !== 'string' || typeof record.recommendedVersion !== 'string') {
    return null;
  }
  const storeUrl = typeof record.storeUrl === 'string' && record.storeUrl.startsWith('https://') ? record.storeUrl : DEFAULT_STORE_URL;
  return {
    ios: {
      minVersion: record.minVersion.trim(),
      recommendedVersion: record.recommendedVersion.trim(),
      storeUrl,
    },
  };
}

/**
 * Decide whether launch should continue, nudge, or hold for an update.
 * Invalid versions fail open so a bad remote file never blocks a local-first pond.
 */
export function decideUpdate(input: {
  installed: string;
  config: RemoteVersionConfig | null;
  dismissedRecommended: string | null;
}): UpdateDecision {
  if (!input.config) {
    return { kind: 'none' };
  }
  const { minVersion, recommendedVersion, storeUrl } = input.config.ios;
  const vsMin = compareSemver(input.installed, minVersion);
  const vsRecommended = compareSemver(input.installed, recommendedVersion);
  if (vsMin == null || vsRecommended == null) {
    return { kind: 'none' };
  }
  if (vsMin < 0) {
    return { kind: 'hard', minVersion, storeUrl };
  }
  if (vsRecommended < 0) {
    if (input.dismissedRecommended === recommendedVersion) {
      return { kind: 'none' };
    }
    return { kind: 'soft', recommendedVersion, storeUrl };
  }
  return { kind: 'none' };
}
