import {
  unavailableSession,
  type SpeechPermission,
  type SpeechSession,
} from '@/debrief/speech-session';
import {
  chooseRecognitionMode,
  shouldRetryWithoutOnDevice,
  speechFailureFromError,
  speechFailureMessage,
} from '@/debrief/speech-plan';
import { applyRecognitionResult, collapseRepeatedTranscript, joinSessionTranscript } from '@/debrief/transcript';

export type { SpeechPermission, SpeechSession };

type RecognitionModule = typeof import('expo-speech-recognition').ExpoSpeechRecognitionModule;

const LANG = 'en-US';

async function loadModule(): Promise<RecognitionModule | null> {
  try {
    const loaded = await import('expo-speech-recognition');
    return loaded.ExpoSpeechRecognitionModule;
  } catch {
    return null;
  }
}

export async function requestDebriefPermissions(): Promise<SpeechPermission> {
  const module = await loadModule();
  if (!module) {
    return {
      granted: false,
      restricted: false,
      canAskAgain: false,
      message: speechFailureMessage('unavailable'),
    };
  }
  const permission = await module.requestPermissionsAsync();
  if (!permission.granted) {
    return {
      granted: false,
      restricted: permission.restricted === true,
      canAskAgain: permission.canAskAgain,
      message: speechFailureMessage(
        permission.restricted ? 'restricted' : 'permission-denied',
        permission.restricted === true,
      ),
    };
  }
  return { granted: true, restricted: false, canAskAgain: true, message: null };
}

function startOptions(onDevice: boolean) {
  return {
    lang: LANG,
    interimResults: true,
    continuous: true,
    addsPunctuation: true,
    requiresOnDeviceRecognition: onDevice,
    iosTaskHint: 'dictation' as const,
    iosCategory: {
      category: 'playAndRecord' as const,
      categoryOptions: ['defaultToSpeaker', 'allowBluetooth'] as ('defaultToSpeaker' | 'allowBluetooth')[],
      mode: 'measurement' as const,
    },
    volumeChangeEventOptions: {
      enabled: true,
      intervalMillis: 120,
    },
  };
}

/**
 * iPhone speech recognition for Debrief. Prefers on-device recognition, then
 * Apple speech if the locale model is missing. Failures stay on the voice
 * screen with a readable reason. Typing is never started from here.
 */
export async function startAppleSpeech(): Promise<SpeechSession> {
  const module = await loadModule();
  if (!module) {
    return unavailableSession('unavailable', speechFailureMessage('unavailable'));
  }

  try {
    const mode = chooseRecognitionMode({
      recognitionAvailable: module.isRecognitionAvailable(),
      onDeviceSupported: module.supportsOnDeviceRecognition(),
    });
    if (mode === 'unavailable') {
      return unavailableSession('unavailable', speechFailureMessage('unavailable'));
    }

    const permission = await requestDebriefPermissions();
    if (!permission.granted) {
      return unavailableSession(
        permission.restricted ? 'restricted' : 'permission-denied',
        permission.message ?? speechFailureMessage('permission-denied'),
      );
    }

    let onDevice = mode === 'on-device';

    let transcript = '';
    let sessionBase = '';
    let sessionText = '';
    let volume = 0;
    let active = true;
    let retried = false;
    let retrying = false;
    let failureMessage: string | null = null;
    const listeners = new Set<(text: string, level: number) => void>();
    const emit = () => {
      for (const listener of listeners) {
        listener(transcript, volume);
      }
    };

    const resultSub = module.addListener('result', (event) => {
      const next = event.results.reduce((best, item) => {
        const spoken = item.transcript ?? '';
        return spoken.length > best.length ? spoken : best;
      }, '');
      sessionText = applyRecognitionResult(sessionText, next, event.isFinal);
      transcript = joinSessionTranscript(sessionBase, sessionText);
      emit();
    });
    const volumeSub = module.addListener('volumechange', (event) => {
      volume = event.value;
      emit();
    });

    const start = () => {
      module.start(startOptions(onDevice));
    };

    const errorSub = module.addListener('error', (event) => {
      if (!active) {
        return;
      }
      if (event.error === 'aborted' || event.error === 'no-speech') {
        return;
      }
      if (shouldRetryWithoutOnDevice({ mode: onDevice ? 'on-device' : 'apple', error: event.error, alreadyRetried: retried })) {
        retried = true;
        retrying = true;
        onDevice = false;
        void module.requestSpeechRecognizerPermissionsAsync().then((speech) => {
          retrying = false;
          if (!active) {
            return;
          }
          if (!speech.granted) {
            failureMessage = speechFailureMessage(
              speech.restricted ? 'restricted' : 'permission-denied',
              speech.restricted === true,
            );
            emit();
            return;
          }
          start();
        });
        return;
      }
      failureMessage = speechFailureMessage(speechFailureFromError(event.error));
      emit();
    });

    const endSub = module.addListener('end', () => {
      if (active && !failureMessage && !retrying) {
        sessionBase = transcript.trim();
        sessionText = '';
        try {
          start();
        } catch {
          failureMessage = speechFailureMessage('start-failed');
          emit();
        }
      }
    });

    start();

    return {
      available: true,
      onDevice,
      failure: null,
      get message() {
        return failureMessage;
      },
      getTranscript: () => collapseRepeatedTranscript(transcript),
      subscribe: (listener) => {
        listeners.add(listener);
        listener(transcript, volume);
        return () => {
          listeners.delete(listener);
        };
      },
      stop: async () => {
        active = false;
        try {
          module.stop();
        } catch {
          // Already stopped, or the native module went away.
        }
        await new Promise<void>((resolve) => {
          const timeout = setTimeout(resolve, 1600);
          const finished = module.addListener('end', () => {
            clearTimeout(timeout);
            finished.remove();
            resolve();
          });
        });
        resultSub.remove();
        volumeSub.remove();
        errorSub.remove();
        endSub.remove();
        return collapseRepeatedTranscript(transcript);
      },
    };
  } catch {
    return unavailableSession('start-failed', speechFailureMessage('start-failed'));
  }
}
