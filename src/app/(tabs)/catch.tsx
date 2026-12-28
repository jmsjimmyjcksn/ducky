import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';

import { DuckyLook } from '@/components/DuckyLook';
import { AppText, Button, Field, Screen } from '@/components/ui';
import { useData } from '@/data/provider';
import { startAppleSpeech, type SpeechSession } from '@/debrief/speech';
import { useLook } from '@/hooks/useLook';
import { usePalette } from '@/theme/palette';

export default function CatchScreen() {
  const palette = usePalette();
  const look = useLook();
  const { repo, refresh, snapshot } = useData();
  const params = useLocalSearchParams<{ onboarding?: string }>();
  const onboarding = params.onboarding === '1' || snapshot.profile.stage === 'catch';
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState('');
  const [typed, setTyped] = useState('');
  const [pick, setPick] = useState(false);
  const sessionRef = useRef<SpeechSession | null>(null);

  const attach = useCallback((session: SpeechSession) => {
    sessionRef.current = session;
    setListening(session.available);
    session.subscribe((text) => setHeard(text));
  }, []);

  useEffect(() => {
    return () => {
      void sessionRef.current?.stop();
    };
  }, []);

  const start = () => {
    if (!snapshot.profile.micAsked) {
      router.push('/mic');
      return;
    }
    setHeard('');
    void startAppleSpeech().then(attach);
  };

  const finish = () => {
    void (async () => {
      const text = ((await sessionRef.current?.stop()) ?? heard).trim() || typed.trim();
      sessionRef.current = null;
      setListening(false);
      if (!text) {
        return;
      }
      setHeard(text);
      const match = snapshot.people.find((person) => text.toLowerCase().includes(person.name.toLowerCase().split(' ')[0] ?? ''));
      if (match) {
        await save(match.id, text);
        return;
      }
      if (snapshot.people.length === 1 && snapshot.people[0]) {
        await save(snapshot.people[0].id, text);
        return;
      }
      setPick(true);
    })();
  };

  const save = async (personId: string, text: string) => {
    await repo.saveThought(personId, text);
    refresh();
    if (onboarding) {
      await repo.setStage('notify');
      refresh();
      router.replace('/notify');
      return;
    }
    router.push(`/person/${personId}`);
  };

  return (
    <Screen
      tabbed={!onboarding}
      footer={
        <>
          {listening ? <Button label="Done" onPress={finish} /> : <Button label="Catch a thought" onPress={start} />}
          <Button label="Type it instead" tone="ghost" onPress={() => setTyped((value) => value || ' ')} />
        </>
      }>
      <AppText size={28} weight="title" center>
        Catch a thought
      </AppText>
      <AppText center muted>
        One press. Speak. Done.
      </AppText>
      <View style={{ alignItems: 'center' }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Catch a thought" onPress={listening ? finish : start}>
          <DuckyLook look={look} size={180} />
        </Pressable>
      </View>
      {heard ? <AppText center>{heard}</AppText> : null}
      {typed ? <Field value={typed.trim()} onChangeText={setTyped} placeholder="A thought about someone" /> : null}
      {typed.trim() ? <Button label="Save this thought" onPress={() => {
        setHeard(typed.trim());
        if (snapshot.people.length === 1 && snapshot.people[0]) {
          void save(snapshot.people[0].id, typed.trim());
          return;
        }
        setPick(true);
      }} /> : null}
      {pick
        ? snapshot.people.map((person) => (
            <Button key={person.id} label={person.name} tone="outline" onPress={() => void save(person.id, heard || typed.trim())} />
          ))
        : null}
      <View style={{ height: 0, backgroundColor: palette.cream }} />
    </Screen>
  );
}
