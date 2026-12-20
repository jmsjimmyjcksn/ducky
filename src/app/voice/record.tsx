import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';

import { DebriefRecorder } from '@/components/DebriefRecorder';
import { Ducky } from '@/components/Ducky';
import { AppText, Badge, Button, Card, Screen } from '@/components/ui';
import { strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { mockExtract } from '@/debrief/extract';
import { startAppleSpeech, type SpeechSession } from '@/debrief/speech';
import { useReduceMotion } from '@/motion/useMotion';
import { usePalette } from '@/theme/palette';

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
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Badge label={strings.listening} tone="yellow" />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cancel recording"
          onPress={() => {
            void sessionRef.current?.stop();
            router.back();
          }}
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            borderWidth: 1,
            borderColor: palette.border,
            backgroundColor: palette.white,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <AppText size={18} weight="label">
            ×
          </AppText>
        </Pressable>
      </View>
      <View style={{ alignItems: 'center', gap: 16, paddingVertical: 12 }}>
        <View
          style={{
            width: 160,
            height: 160,
            borderRadius: 80,
            borderWidth: 2,
            borderColor: palette.border,
            backgroundColor: palette.white,
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}>
          <Ducky pose="quack" size={148} />
        </View>
        <AppText size={32} weight="mono" center>
          {clock(seconds)}
        </AppText>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, height: 64 }}>
          {Array.from({ length: reduce ? 8 : 13 }, (_, index) => (
            <View
              key={index}
              style={{
                width: 8,
                height: 16 + ((index * 11) % 48),
                borderRadius: 4,
                backgroundColor: index < 6 ? palette.text : palette.yellow,
              }}
            />
          ))}
        </View>
        <AppText size={16} weight="label" center>
          {strings.noRush}
        </AppText>
      </View>
      <Card>
        <AppText size={14} muted>
          {speechOn ? strings.speechListening : strings.speechUnavailable}
        </AppText>
      </Card>
    </Screen>
  );
}
