import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';

import { DebriefRecorder } from '@/components/DebriefRecorder';
import { Ducky } from '@/components/Ducky';
import { AppText, Button, Screen } from '@/components/ui';
import { strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { mockExtract } from '@/debrief/extract';
import { startAppleSpeech, type SpeechSession } from '@/debrief/speech';
import { useReduceMotion } from '@/motion/useMotion';
import { usePalette } from '@/theme/palette';
import { colors } from '@/theme/tokens';

function clock(total: number): string {
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export default function RecordScreen() {
  const palette = usePalette();
  const reduce = useReduceMotion();
  const { repo, refresh, snapshot } = useData();
  const [seconds, setSeconds] = useState(0);
  const [speechOn, setSpeechOn] = useState(false);
  const sessionRef = useRef<SpeechSession | null>(null);

  useEffect(() => {
    const id = setInterval(() => setSeconds((current) => current + 1), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    let cancelled = false;
    void startAppleSpeech().then((session) => {
      if (cancelled) {
        void session.stop();
        return;
      }
      sessionRef.current = session;
      setSpeechOn(session.available);
    });
    return () => {
      cancelled = true;
      const session = sessionRef.current;
      sessionRef.current = null;
      void session?.stop();
    };
  }, []);

  return (
    <Screen
      footer={
        <Button
          label={strings.tapToFinish}
          onPress={() => {
            void (async () => {
              const heard = (await sessionRef.current?.stop()) ?? '';
              sessionRef.current = null;
              if (!heard) {
                router.replace('/voice/type');
                return;
              }
              const draft = mockExtract(
                heard,
                snapshot.people.map((person) => ({ id: person.id, name: person.name })),
              );
              await repo.setDraft(draft);
              refresh();
              router.replace('/voice/review');
            })();
          }}
        />
      }>
      <DebriefRecorder onUri={() => undefined} />
      <AppText weight="label" center>
        {strings.listening}
      </AppText>
      <Ducky pose="listening" size={140} />
      <AppText size={60} weight="title" center>
        {clock(seconds)}
      </AppText>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 4, height: 72 }}>
        {Array.from({ length: reduce ? 8 : 18 }, (_, index) => (
          <View
            key={index}
            style={{
              width: 6,
              height: 12 + ((index * 17) % 48),
              borderRadius: 3,
              backgroundColor: index < 8 ? palette.text : colors.yellow,
              borderWidth: index < 8 ? 0 : 1.5,
              borderColor: colors.text,
            }}
          />
        ))}
      </View>
      <AppText center>{strings.noRush}</AppText>
      <AppText center muted>
        {speechOn ? strings.speechListening : strings.speechUnavailable}
      </AppText>
    </Screen>
  );
}
