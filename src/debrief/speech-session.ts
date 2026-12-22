export type SpeechFailure =
  | 'unavailable'
  | 'permission-denied'
  | 'restricted'
  | 'start-failed'
  | 'no-speech'
  | 'interrupted';

export type SpeechPermission = {
  granted: boolean;
  restricted: boolean;
  canAskAgain: boolean;
  message: string | null;
};

export type SpeechSession = {
  available: boolean;
  onDevice: boolean;
  failure: SpeechFailure | null;
  message: string | null;
  getTranscript: () => string;
  subscribe: (listener: (text: string, volume: number) => void) => () => void;
  stop: () => Promise<string>;
};

export const speechUnavailable: SpeechSession = {
  available: false,
  onDevice: false,
  failure: 'unavailable',
  message: 'Speech recognition is not available in this build. You can type the debrief instead.',
  getTranscript: () => '',
  subscribe: () => () => undefined,
  stop: async () => '',
};

export function unavailableSession(failure: SpeechFailure, message: string): SpeechSession {
  return {
    ...speechUnavailable,
    failure,
    message,
  };
}
