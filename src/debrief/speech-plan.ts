import type { SpeechFailure } from '@/debrief/speech-session';

export type RecognitionMode = 'on-device' | 'apple' | 'unavailable';

export function chooseRecognitionMode(input: {
  recognitionAvailable: boolean;
  onDeviceSupported: boolean;
}): RecognitionMode {
  if (!input.recognitionAvailable) {
    return 'unavailable';
  }
  if (input.onDeviceSupported) {
    return 'on-device';
  }
  return 'apple';
}

export function shouldRetryWithoutOnDevice(input: {
  mode: RecognitionMode;
  error: string;
  alreadyRetried: boolean;
}): boolean {
  return input.mode === 'on-device' && input.error === 'not-allowed' && !input.alreadyRetried;
}

export function speechFailureFromError(error: string): SpeechFailure {
  if (error === 'not-allowed') {
    return 'permission-denied';
  }
  if (error === 'interrupted') {
    return 'interrupted';
  }
  if (error === 'no-speech' || error === 'speech-timeout') {
    return 'no-speech';
  }
  if (error === 'service-not-allowed' || error === 'language-not-supported') {
    return 'unavailable';
  }
  return 'start-failed';
}

export function speechFailureMessage(failure: SpeechFailure, restricted = false): string {
  if (restricted || failure === 'restricted') {
    return 'Speech recognition is restricted on this iPhone. Check Screen Time or device management, then try again. Typing stays a separate choice.';
  }
  if (failure === 'permission-denied') {
    return 'Ducktin needs the microphone and speech recognition to hear you. Allow both in Settings, then tap Try listening again. Typing is a separate choice.';
  }
  if (failure === 'unavailable') {
    return 'Speech recognition is not available right now. Turn on Siri or Dictation, then try again. Typing is a separate choice.';
  }
  if (failure === 'interrupted') {
    return 'Listening was interrupted. Tap Try listening again when you are ready.';
  }
  if (failure === 'no-speech') {
    return 'Ducktin did not catch any words. Talk again, or type the debrief as a separate choice.';
  }
  return 'Ducktin could not start listening. Tap Try listening again. Typing is a separate choice.';
}

/** Empty speech stays on the voice screen. Typing is never the automatic next step. */
export function nextAfterVoiceStop(transcript: string): 'review' | 'stay' {
  return transcript.trim() ? 'review' : 'stay';
}
