import { AudioModule, RecordingPresets, setAudioModeAsync, useAudioRecorder } from 'expo-audio';
import { useEffect } from 'react';

/** Records for as long as the screen stays open. There is no duration cap. */
export function DebriefRecorder({ onUri }: { onUri: (uri: string | null) => void }) {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);

  useEffect(() => {
    let stopped = false;
    void (async () => {
      try {
        const permission = await AudioModule.requestRecordingPermissionsAsync();
        if (!permission.granted || stopped) {
          onUri(null);
          return;
        }
        await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
        await recorder.prepareToRecordAsync();
        recorder.record();
      } catch {
        onUri(null);
      }
    })();
    return () => {
      stopped = true;
      void recorder.stop().then(() => {
        onUri(recorder.uri);
      });
    };
  }, [onUri, recorder]);

  return null;
}
