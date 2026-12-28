import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { type ReactNode } from 'react';
import { AppState, Pressable, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DuckyLook } from '@/components/DuckyLook';
import { PostcardToggle, StickerButton, StickerCard } from '@/components/sticker';
import { AppText } from '@/components/ui';
import { currentGrowthStage } from '@/companion/growth';
import { useData } from '@/data/provider';
import { dayKey } from '@/game/rules';
import { useLook } from '@/hooks/useLook';
import { buildMorningReveal, morningGapLine, replyMorningReady, sendReturnCounts } from '@/morning/reveal';
import { usePalette } from '@/theme/palette';
import { fonts } from '@/theme/tokens';

export default function TodayScreen() {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const look = useLook();
  const { repo, snapshot } = useData();
  const [now] = useState(() => Date.now());
  const [starter, setStarter] = useState<string | null>(null);
  const [postcardInstead, setPostcardInstead] = useState(false);
  const [held, setHeld] = useState<{ personId: string | null; day: string | null }>({ personId: null, day: null });
  const [reply, setReply] = useState<{ personId: string | null; note: string | null }>({ personId: null, note: null });
  const [pendingSend, setPendingSend] = useState<{ personId: string; startedAt: string | null } | null>(null);
  const today = dayKey(new Date(now));

  useEffect(() => {
    let live = true;
    void repo.getRedesign().then((state) => {
      if (!live) {
        return;
      }
      setHeld({ personId: state.morningPersonId, day: state.morningDay });
      setReply({ personId: state.replyPersonId, note: state.replyNote });
      if (state.sendViaApp && state.sendPersonId) {
        setPendingSend({ personId: state.sendPersonId, startedAt: state.sendStartedAt });
      }
    });
    return () => {
      live = false;
    };
  }, [repo, snapshot.people.length]);

  const reveal = useMemo(
    () =>
      buildMorningReveal({
        people: snapshot.people,
        memories: snapshot.memories,
        starters: snapshot.starters,
        now,
        heldPersonId: held.personId,
        heldDay: held.day,
      }),
    [held.day, held.personId, now, snapshot.memories, snapshot.people, snapshot.starters],
  );

  useEffect(() => {
    if (reveal && (held.day !== today || held.personId !== reveal.person.id)) {
      void repo.holdMorningPerson(reveal.person.id, today);
    }
  }, [held.day, held.personId, repo, reveal, today]);

  const draft = starter ?? reveal?.starter ?? '';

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
        paddingTop: insets.top + 24,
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
          <DuckyLook look={look} size={160} stage={currentGrowthStage()} />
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

  if (!reveal) {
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

  return shell(
    <>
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
          <DuckyLook look={look} size={148} stage={currentGrowthStage()} />
        </View>
      </Pressable>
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
      </StickerCard>
      <Pressable accessibilityRole="button" onPress={() => router.push('/settings')} style={{ alignSelf: 'center' }}>
        <AppText size={13} muted>
          Settings
        </AppText>
      </Pressable>
    </>,
  );
}
