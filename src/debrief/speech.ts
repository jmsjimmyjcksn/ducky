export type SpeechSession = {
  available: boolean;
  stop: () => Promise<string>;
};

/**
 * Apple on-device recognition (SFSpeechRecognizer, requiresOnDeviceRecognition)
 * belongs behind this function. This build does not link that native module:
 * there is no Xcode here, and a dev build would be required to verify it.
 * Callers keep the typed fallback.
 */
export async function startAppleSpeech(): Promise<SpeechSession> {
  return {
    available: false,
    stop: async () => '',
  };
}
