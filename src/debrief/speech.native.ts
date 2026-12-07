import { speechUnavailable, type SpeechSession } from '@/debrief/speech-session';
import { applyRecognitionResult } from '@/debrief/transcript';

export type { SpeechSession };

/**
 * On-device Apple speech recognition. If the locale model or permission is missing,
 * this returns unavailable so the typed fallback stays in charge. It does not fall
 * back to network recognition.
 */
export async function startAppleSpeech(): Promise<SpeechSession> {
  try {
    const { ExpoSpeechRecognitionModule } = await import('expo-speech-recognition');
    if (!ExpoSpeechRecognitionModule.isRecognitionAvailable()) {
      return speechUnavailable;
    }
    if (!ExpoSpeechRecognitionModule.supportsOnDeviceRecognition()) {
      return speechUnavailable;
    }
    const permission = await ExpoSpeechRecognitionModule.requestMicrophonePermissionsAsync();
    if (!permission.granted) {
      return speechUnavailable;
    }

    let transcript = '';
    const resultSub = ExpoSpeechRecognitionModule.addListener('result', (event) => {
      const next = event.results[0]?.transcript ?? '';
      transcript = applyRecognitionResult(transcript, next, event.isFinal);
    });

    ExpoSpeechRecognitionModule.start({
      lang: 'en-US',
      interimResults: true,
      continuous: true,
      addsPunctuation: true,
      requiresOnDeviceRecognition: true,
    });

    return {
      available: true,
      stop: async () => {
        try {
          ExpoSpeechRecognitionModule.stop();
        } catch {
          // Already stopped, or the native module went away.
        }
        await new Promise((resolve) => setTimeout(resolve, 400));
        resultSub.remove();
        return transcript.trim();
      },
    };
  } catch {
    return speechUnavailable;
  }
}
