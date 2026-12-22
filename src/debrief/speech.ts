import {
  speechUnavailable,
  unavailableSession,
  type SpeechPermission,
  type SpeechSession,
} from '@/debrief/speech-session';
import { speechFailureMessage } from '@/debrief/speech-plan';

export type { SpeechPermission, SpeechSession };

/**
 * Web and any build without the native module. iOS uses speech.native.ts.
 */
export async function requestDebriefPermissions(): Promise<SpeechPermission> {
  return {
    granted: false,
    restricted: false,
    canAskAgain: false,
    message: speechFailureMessage('unavailable'),
  };
}

export async function startAppleSpeech(): Promise<SpeechSession> {
  return unavailableSession('unavailable', speechUnavailable.message ?? speechFailureMessage('unavailable'));
}
