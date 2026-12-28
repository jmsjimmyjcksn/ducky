import { router } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Linking, Pressable, View } from 'react-native';

import { DressedDucky } from '@/components/DressedDucky';
import { AppText, Badge, Button, Card, Screen } from '@/components/ui';
import { strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { draftFromTranscript, needsDebriefDisclosure } from '@/debrief/prepare';
import { nextAfterVoiceStop } from '@/debrief/speech-plan';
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
  const [starting, setStarting] = useState(true);
  const [transcript, setTranscript] = useState('');
  const [volume, setVolume] = useState(0);
  const [problem, setProblem] = useState<string | null>(null);
  const sessionRef = useRef<SpeechSession | null>(null);
  const unsubRef = useRef<(() => void) | null>(null);

  const attach = useCallback((session: SpeechSession) => {
    unsubRef.current?.();
    sessionRef.current = session;
    setSpeechOn(session.available);
    setStarting(false);
    setProblem(session.message ?? (session.available ? null : strings.speechUnavailable));
    unsubRef.current = session.subscribe((text, level) => {
      setTranscript(text);
      setVolume(level);
      if (session.message) {
        setProblem(session.message);
      }
    });
  }, []);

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
      attach(session);
    });
    return () => {
      cancelled = true;
      unsubRef.current?.();
      unsubRef.current = null;
      const session = sessionRef.current;
      sessionRef.current = null;
      void session?.stop();
    };
  }, [attach]);

  const finish = () => {
    void (async () => {
      const heard = (await sessionRef.current?.stop()) ?? transcript;
      sessionRef.current = null;
      unsubRef.current?.();
      unsubRef.current = null;
      if (nextAfterVoiceStop(heard) === 'stay') {
        setSpeechOn(false);
        setProblem(strings.noHeardYet);
        return;
      }
      const people = snapshot.people.map((person) => ({ id: person.id, name: person.name }));
      if (needsDebriefDisclosure(snapshot.profile.debriefAiConsent)) {
        await repo.setDraft({
          transcript: heard.trim(),
          personId: null,
          personName: 'Someone',
          memories: [],
          quests: [],
          followUps: [],
          questTitle: '',
          questSource: heard.trim().slice(0, 80),
          energyMinutes: 2,
          captures: [],
        });
        refresh();
        router.replace('/voice/disclose');
        return;
      }
      const extracted = await draftFromTranscript(heard, people, snapshot.profile.debriefAiConsent);
      const only = snapshot.people.length === 1 ? snapshot.people[0] : null;
      const draft = only && !extracted.personId ? { ...extracted, personId: only.id, personName: only.name } : extracted;
      await repo.setDraft(draft);
      refresh();
      router.replace('/voice/review');
    })();
  };

  const retry = () => {
    void sessionRef.current?.stop();
    sessionRef.current = null;
    setTranscript('');
    setStarting(true);
    setProblem(null);
    void startAppleSpeech().then((session) => {
      attach(session);
    });
  };

  const bars = Array.from({ length: reduce ? 8 : 13 }, (_, index) => {
    const heard = Math.max(0, volume + 2);
    const height = 16 + ((index * 11 + Math.round(heard * 8)) % 48);
    return height;
  });

  return (
    <Screen
      footer={
        <>
          <Button label="Submit" onPress={finish} />
          {problem ? <Button label={strings.speechRetry} tone="outline" onPress={retry} /> : null}
          {problem ? (
            <Button label={strings.speechTypeSeparate} tone="ghost" onPress={() => router.replace('/voice/type')} />
          ) : null}
        </>
      }>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Badge label={speechOn ? strings.listening : starting ? strings.speechStarting : strings.speechRetry} tone="yellow" />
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
          <DressedDucky size={148} />
        </View>
        <AppText size={32} weight="mono" center>
          {clock(seconds)}
        </AppText>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, height: 64 }}>
          {bars.map((height, index) => (
            <View
              key={index}
              style={{
                width: 8,
                height,
                borderRadius: 4,
                backgroundColor: volume > 0 ? palette.tangerine : index < 6 ? palette.text : palette.yellow,
              }}
            />
          ))}
        </View>
        <Button label={speechOn ? 'Listening… tap to restart the mic' : 'Tap the mic to talk'} onPress={retry} />
        <AppText size={16} weight="label" center>
          {strings.noRush}
        </AppText>
      </View>
      <Card>
        <AppText size={13} weight="label" muted>
          {strings.heardLive}
        </AppText>
        <AppText size={18}>{transcript.trim() ? transcript : strings.heardLiveEmpty}</AppText>
      </Card>
      <Card>
        <AppText size={14} muted>
          {problem ?? (speechOn ? strings.speechListening : starting ? strings.speechStarting : strings.speechUnavailable)}
        </AppText>
        {problem ? (
          <Button label={strings.openSettings} tone="ghost" onPress={() => void Linking.openSettings()} />
        ) : null}
      </Card>
    </Screen>
  );
}
