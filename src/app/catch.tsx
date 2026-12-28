import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DuckyLook } from '@/components/DuckyLook';
import { BackButton, StickerButton } from '@/components/sticker';
import { AppText, Field } from '@/components/ui';
import { useData } from '@/data/provider';
import { startAppleSpeech, type SpeechSession } from '@/debrief/speech';
import { useLook } from '@/hooks/useLook';
import { usePalette } from '@/theme/palette';
import { colors } from '@/theme/tokens';

export default function CatchScreen() {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const look = useLook();
  const { repo, refresh, snapshot } = useData();
  const params = useLocalSearchParams<{ onboarding?: string }>();
  const onboarding = params.onboarding === '1' || snapshot.profile.stage === 'catch';
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState('');
  const [typed, setTyped] = useState('');
  const [typing, setTyping] = useState(false);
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
    <View
      style={{
        flex: 1,
        backgroundColor: palette.cream,
        paddingTop: insets.top + 16,
        paddingHorizontal: 24,
        paddingBottom: insets.bottom + 24,
      }}>
      {onboarding ? <View style={{ height: 48 }} /> : <BackButton onPress={() => router.replace('/(tabs)/ducky')} label="Back to Ducky home" />}
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 28 }}>
        <View
          style={{
            width: 160,
            height: 160,
            borderRadius: 80,
            backgroundColor: palette.yellowSoft,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <DuckyLook look={look} size={148} />
        </View>
        <AppText size={24} weight="title" center>
          Say the thought before it floats away.
        </AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Press and hold to record a thought"
          onPressIn={start}
          onPressOut={finish}
          style={({ pressed }) => ({
            width: 144,
            height: 144,
            borderRadius: 72,
            borderWidth: 4,
            borderColor: palette.border,
            backgroundColor: pressed || listening ? palette.yellowGlow : palette.yellow,
            alignItems: 'center',
            justifyContent: 'center',
            transform: [{ translateY: pressed ? 4 : 0 }],
            boxShadow: pressed ? '0 2px 0 #261710' : '0 6px 0 #261710',
          })}>
          <View style={{ alignItems: 'center', gap: 2 }}>
            <View
              style={{
                width: 28,
                height: 48,
                borderRadius: 14,
                borderWidth: 3,
                borderColor: colors.text,
                backgroundColor: palette.cream,
              }}
            />
            <View style={{ width: 44, height: 18, borderBottomLeftRadius: 22, borderBottomRightRadius: 22, borderWidth: 3, borderTopWidth: 0, borderColor: colors.text }} />
            <View style={{ width: 3, height: 10, backgroundColor: colors.text }} />
            <View style={{ width: 22, height: 3, backgroundColor: colors.text, borderRadius: 2 }} />
          </View>
        </Pressable>
        <AppText size={13} muted>
          {listening ? 'Ducky is listening...' : 'Hold to speak'}
        </AppText>
        {heard ? <AppText center>{heard}</AppText> : null}
        {typing ? (
          <View style={{ width: '100%', gap: 10 }}>
            <Field value={typed} onChangeText={setTyped} placeholder="A thought about someone" />
            {typed.trim() ? (
              <StickerButton
                label="Save this thought"
                onPress={() => {
                  setHeard(typed.trim());
                  if (snapshot.people.length === 1 && snapshot.people[0]) {
                    void save(snapshot.people[0].id, typed.trim());
                    return;
                  }
                  setPick(true);
                }}
              />
            ) : null}
          </View>
        ) : (
          <Pressable accessibilityRole="button" onPress={() => setTyping(true)}>
            <AppText size={13} muted>
              Type it instead
            </AppText>
          </Pressable>
        )}
        {pick
          ? snapshot.people.map((person) => (
              <StickerButton key={person.id} label={person.name} tone="secondary" onPress={() => void save(person.id, heard || typed.trim())} />
            ))
          : null}
      </View>
    </View>
  );
}
