import { speechUnavailable, type SpeechSession } from '@/debrief/speech-session';

export type { SpeechSession };

/**
 * Web and any build without the native module. iOS uses speech.native.ts.
 */
export async function startAppleSpeech(): Promise<SpeechSession> {
  return speechUnavailable;
}
