import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { AppState, Pressable, View } from 'react-native';

import { DuckyLook } from '@/components/DuckyLook';
import { PondStage } from '@/components/PondStage';
import { AppText, Button, Field } from '@/components/ui';
import { currentGrowthStage } from '@/companion/growth';
import { useData } from '@/data/provider';
import { useLook } from '@/hooks/useLook';
import { buildMorningReveal, replyMorningReady, sendReturnCounts } from '@/morning/reveal';
import { dayKey } from '@/game/rules';
import { usePalette } from '@/theme/palette';

export default function TodayScreen() {
  const palette = usePalette();
  const look = useLook();
  const { repo, snapshot } = useData();
  const [now] = useState(() => Date.now());
  const [starter, setStarter] = useState<string | null>(null);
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

  if (replyMorningReady(reply) && reply.personId) {
    const person = snapshot.people.find((item) => item.id === reply.personId);
    return (
      <PondStage
        header={
          <>
            <AppText size={14} weight="label">
              {snapshot.profile.feathers} Feathers
            </AppText>
            <AppText size={28} weight="title">
              {person ? `${person.name} wrote back` : 'Someone wrote back'}
            </AppText>
          </>
        }
        footer={<Button label="See today" onPress={() => router.replace('/(tabs)/today')} />}>
        <DuckyLook look={look} size={180} />
        <AppText center>{reply.note}</AppText>
      </PondStage>
    );
  }

  if (!reveal) {
    return (
      <PondStage
        header={<AppText size={28} weight="title">Ducky is ready</AppText>}
        footer={
          <Button
            label="Add a person"
            onPress={() => {
              void repo.canAddPerson().then((allowed) => router.push(allowed ? '/add' : '/spots'));
            }}
          />
        }>
        <DuckyLook look={look} size={180} />
        <AppText center>Add one person and Ducky can bring them to you in the morning.</AppText>
      </PondStage>
    );
  }

  const send = () => {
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
    <PondStage
      header={
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <AppText size={14} weight="label">
            {snapshot.profile.feathers} Feathers
          </AppText>
          <Pressable accessibilityRole="button" onPress={() => router.push('/settings')}>
            <AppText size={14} weight="label">
              Settings
            </AppText>
          </Pressable>
        </View>
      }
      footer={
        <>
          <Button label="Send" onPress={send} />
          <Button
            label="Send a Ducky postcard?"
            tone="ghost"
            onPress={() => router.push({ pathname: '/postcard', params: { personId: reveal.person.id } })}
          />
        </>
      }>
      <Pressable accessibilityRole="button" accessibilityLabel={`Open ${reveal.person.name}`} onPress={() => router.push(`/person/${reveal.person.id}`)}>
        <DuckyLook look={look} size={168} stage={currentGrowthStage()} />
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={`Open ${reveal.person.name}`} onPress={() => router.push(`/person/${reveal.person.id}`)}>
        <AppText size={28} weight="title" center>
          {reveal.person.name}
        </AppText>
      </Pressable>
      <View style={{ width: '100%', backgroundColor: palette.cream, borderRadius: 16, padding: 12, gap: 6 }}>
        <AppText center>{reveal.warmth}</AppText>
        <AppText center muted>
          {reveal.gap}
        </AppText>
        <Field value={draft} onChangeText={setStarter} />
      </View>
    </PondStage>
  );
}
