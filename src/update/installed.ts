import Constants from 'expo-constants';

type ConstantsWithNativeVersion = typeof Constants & {
  nativeApplicationVersion?: string | null;
};

/** Installed app version from Expo Constants, falling back to the embedded config. */
export function readInstalledVersion(): string {
  const constants = Constants as ConstantsWithNativeVersion;
  const native = constants.nativeApplicationVersion;
  if (typeof native === 'string' && native.trim()) {
    return native.trim();
  }
  const configured = Constants.expoConfig?.version;
  if (typeof configured === 'string' && configured.trim()) {
    return configured.trim();
  }
  return '0.0.0';
}
