export type StoreChoiceInput = {
  platform: string;
  apiKey: string;
  expoGo: boolean;
  nativeAvailable: boolean;
};

/** Web, Expo Go, a missing native module, or an unset key all stay on the mock store. */
export function shouldUseMockStore(input: StoreChoiceInput): boolean {
  if (input.platform === 'web') {
    return true;
  }
  if (!input.apiKey) {
    return true;
  }
  if (input.expoGo) {
    return true;
  }
  if (!input.nativeAvailable) {
    return true;
  }
  return false;
}
