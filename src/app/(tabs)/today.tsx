import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { type ReactNode } from 'react';
import { AppState, Keyboard, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';

import { KEYBOARD_DONE_ID } from '@/components/keyboard';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DailyQuestCard } from '@/components/DailyQuestCard';
import { DuckyLook } from '@/components/DuckyLook';
import { MorningNameCarousel } from '@/components/MorningNameCarousel';
import { PostcardToggle, StickerButton, StickerCard } from '@/components/sticker';
import { AppText } from '@/components/ui';
import { useData } from '@/data/provider';
import { dayKey } from '@/game/rules';
import { useGrowth } from '@/hooks/useGrowth';
import { useLook } from '@/hooks/useLook';
import { buildMorningReveal, morningGapLine, quietMorningPeople, replyMorningReady, sendReturnCounts } from '@/morning/reveal';
import { usePalette } from '@/theme/palette';
import { fonts } from '@/theme/tokens';

export default function TodayScreen() {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const look = useLook();
  const stage = useGrowth();
  const { repo, refresh, snapshot } = useData();
  const [now] = useState(() => Date.now());
  const [starter, setStarter] = useState<string | null>(null);
  const [postcardInstead, setPostcardInstead] = useState(false);
  const [chosenId, setChosenId] = useState<string | null>(null);
  const [reply, setReply] = useState<{ personId: string | null; note: string | null }>({ personId: null, note: null });
  const [pendingSend, setPendingSend] = useState<{ personId: string; startedAt: string | null } | null>(null);
  const today = dayKey(new Date(now));

  useEffect(() => {
    let live = true;
    void repo.getRedesign().then((state) => {
      if (!live) {
        return;
      }
      setReply({ personId: state.replyPersonId, note: state.replyNote });
      if (state.sendViaApp && state.sendPersonId) {
        setPendingSend({ personId: state.sendPersonId, startedAt: state.sendStartedAt });
      }
    });
    return () => {
      live = false;
    };
  }, [repo, snapshot.people.length]);

  const flock = useMemo(() => {
    const quiet = quietMorningPeople(snapshot.people, now);
    const rest = snapshot.people.filter((person) => !quiet.some((item) => item.id === person.id));
    return [...quiet, ...rest];
  }, [now, snapshot.people]);
  const reveal = useMemo(
    () =>
      chosenId
        ? buildMorningReveal({
            people: snapshot.people,
            memories: snapshot.memories,
            starters: snapshot.starters,
            now,
            heldPersonId: chosenId,
            heldDay: today,
          })
        : null,
    [chosenId, now, snapshot.memories, snapshot.people, snapshot.starters, today],
  );

  const choose = (personId: string) => {
    setChosenId(personId);
    setStarter(null);
    void repo.holdMorningPerson(personId, today);
  };

  const draft = starter ?? reveal?.starter ?? '';
  const dailyQuest = snapshot.quests.find((quest) => quest.status === 'open') ?? null;
  const dailyPerson = dailyQuest ? snapshot.people.find((person) => person.id === dailyQuest.duckytinId) : null;
  const questCard =
    dailyQuest && dailyPerson ? (
      <DailyQuestCard
        quest={dailyQuest}
        personName={dailyPerson.name}
        onDone={() => {
          void repo.completeQuest(dailyQuest.id).then(() => refresh());
        }}
        onSnooze={() => {
          void repo.snoozeQuest(dailyQuest.id).then(() => refresh());
        }}
      />
    ) : null;

  useEffect(() => {
    const sub = AppState.addEventListener('change', (status) => {
      if (status !== 'active' || !pendingSend) {
        return;
      }
      if (sendReturnCounts(pendingSend.startedAt, Date.now())) {
        router.push({ pathname: '/after-send', params: { personId: pendingSend.personId, tier: '2' } });
      }
    });
    return () => sub.remove();
  }, [pendingSend]);

  const shell = (children: ReactNode) => (
    <View
      style={{
        flex: 1,
        backgroundColor: palette.cream,
        paddingTop: insets.top + 56,
        paddingHorizontal: 24,
        paddingBottom: 96,
        justifyContent: 'center',
        gap: 24,
      }}>
      {children}
    </View>
  );

  if (replyMorningReady(reply) && reply.personId) {
    const person = snapshot.people.find((item) => item.id === reply.personId);
    return shell(
      <>
        <View style={{ alignItems: 'center' }}>
          <DuckyLook look={look} size={160} stage={stage} />
        </View>
        <StickerCard>
          <AppText size={24} weight="title">
            {person ? `${person.name} wrote back` : 'Someone wrote back'}
          </AppText>
          <AppText>{reply.note}</AppText>
          <StickerButton label="See today" onPress={() => router.replace('/(tabs)/today')} />
        </StickerCard>
      </>,
    );
  }

  if (snapshot.people.length === 0) {
    return shell(
      <>
        <View style={{ alignItems: 'center' }}>
          <DuckyLook look={look} size={160} />
        </View>
        <StickerCard>
          <AppText size={24} weight="title">
            Ducky is ready
          </AppText>
          <AppText muted>Add one person and Ducky can bring them to you in the morning.</AppText>
          <StickerButton
            label="Add a person"
            onPress={() => {
              void repo.canAddPerson().then((allowed) => router.push(allowed ? '/add' : '/spots'));
            }}
          />
        </StickerCard>
      </>,
    );
  }

  if (!reveal) {
    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: palette.cream }}
        contentContainerStyle={{
          paddingTop: insets.top + 56,
          paddingHorizontal: 24,
          paddingBottom: 120,
          gap: 16,
        }}>
        <View style={{ alignItems: 'center' }}>
          <DuckyLook look={look} size={140} stage={stage} />
        </View>
        <AppText size={26} weight="title" center>
          Who have you not spoken to?
        </AppText>
        <AppText muted center>
          Swipe the name cards to choose any duckytin.
        </AppText>
        <MorningNameCarousel people={flock} now={now} onChoose={choose} />
        {questCard}
        <StickerButton label="Debrief with the mic" onPress={() => router.push('/voice/record')} />
        <StickerButton label="See everyone in your pond" tone="secondary" onPress={() => router.push('/(tabs)/pond')} />
      </ScrollView>
    );
  }

  const send = () => {
    if (postcardInstead) {
      router.push({ pathname: '/postcard-offer', params: { personId: reveal.person.id } });
      return;
    }
    const body = draft.trim() || reveal.starter;
    void repo.markSendOpened(reveal.person.id).then(async () => {
      const url = `sms:?body=${encodeURIComponent(body)}`;
      try {
        await Linking.openURL(url);
      } catch {
        router.push({ pathname: '/after-send', params: { personId: reveal.person.id, tier: '1' } });
        return;
      }
      router.push({ pathname: '/after-send', params: { personId: reveal.person.id, tier: '2' } });
    });
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.cream }}
      contentContainerStyle={{
        paddingTop: insets.top + 24,
        paddingHorizontal: 24,
        paddingBottom: 120,
        gap: 16,
      }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Open ${reveal.person.name}`}
        onPress={() => router.push(`/person/${reveal.person.id}`)}
        style={{ alignItems: 'center' }}>
        <View
          style={{
            width: 160,
            height: 160,
            borderRadius: 80,
            backgroundColor: palette.yellowSoft,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <DuckyLook look={look} size={148} stage={stage} />
        </View>
      </Pressable>
      <MorningNameCarousel people={flock} now={now} selectedId={reveal.person.id} onChoose={choose} />
      {questCard}
      <StickerCard>
        <Pressable accessibilityRole="button" accessibilityLabel={`Open ${reveal.person.name}`} onPress={() => router.push(`/person/${reveal.person.id}`)}>
          <AppText size={24} weight="title">
            {reveal.warmth}
          </AppText>
        </Pressable>
        <AppText size={15} muted>
          {morningGapLine(reveal.person, now)}
        </AppText>
        <View
          style={{
            borderRadius: 24,
            borderWidth: 2.5,
            borderColor: palette.border,
            backgroundColor: palette.creamSoft,
            paddingHorizontal: 16,
            paddingVertical: 14,
          }}>
          <TextInput
            value={draft}
            onChangeText={setStarter}
            multiline
            inputAccessoryViewID={Platform.OS === 'ios' ? KEYBOARD_DONE_ID : undefined}
            blurOnSubmit
            onSubmitEditing={() => Keyboard.dismiss()}
            style={{
              fontFamily: fonts.jakarta,
              fontSize: 18,
              lineHeight: 26,
              color: palette.text,
              minHeight: 52,
            }}
          />
        </View>
        <StickerButton label="SEND" onPress={send} />
        <PostcardToggle value={postcardInstead} onValueChange={setPostcardInstead} label="Send as a Ducky postcard instead." />
        <StickerButton label="Debrief with the mic" tone="secondary" onPress={() => router.push('/voice/record')} />
        <StickerButton label="Choose someone else" tone="secondary" onPress={() => setChosenId(null)} />
      </StickerCard>
      <Pressable accessibilityRole="button" onPress={() => router.push('/settings')} style={{ alignSelf: 'center' }}>
        <AppText size={13} muted>
          Settings
        </AppText>
      </Pressable>
    </ScrollView>
  );
}
