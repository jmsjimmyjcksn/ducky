/** Remote version policy. The legal site is the only remote config host in v1. */
export const VERSION_CONFIG_URL = 'https://ducktin-legal.apps.grok.bot/version.json';

/** Fail open if the version check takes longer than this. */
export const VERSION_FETCH_TIMEOUT_MS = 4000;

export const DEFAULT_STORE_URL = 'https://apps.apple.com/app/ducktin';

export type IosVersionPolicy = {
  minVersion: string;
  recommendedVersion: string;
  storeUrl: string;
};

export type RemoteVersionConfig = {
  ios: IosVersionPolicy;
};
