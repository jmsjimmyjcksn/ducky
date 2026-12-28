import * as Linking from 'expo-linking';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DailyQuestCard } from '@/components/DailyQuestCard';
import { DuckyLook } from '@/components/DuckyLook';
import { BackButton, StickerButton, StickerCard } from '@/components/sticker';
import { AppText } from '@/components/ui';
import { useData } from '@/data/provider';
import { useLook } from '@/hooks/useLook';
import { reachOutAgeLine } from '@/game/rules';
import { starterMessage } from '@/morning/reveal';
import { usePalette } from '@/theme/palette';

export default function PersonView() {
  const look = useLook();
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { repo, refresh, snapshot } = useData();
  const [now] = useState(() => Date.now());
  const person = id ? snapshot.people.find((item) => item.id === id) ?? null : null;
  if (!person) {
    return (
      <View style={{ flex: 1, backgroundColor: palette.cream, padding: 24, paddingTop: insets.top + 16, gap: 16 }}>
        <BackButton onPress={() => router.replace('/(tabs)/today')} />
        <AppText>That person is not here.</AppText>
      </View>
    );
  }
  const memories = snapshot.memories.filter((memory) => memory.duckytinId === person.id);
  const thoughts = memories.filter((memory) => memory.source === 'thought');
  const last = [...memories].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
  const mind = thoughts[0] ?? last;
  const starter = starterMessage(person, snapshot.starters, snapshot.memories);
  const openQuest = snapshot.quests.find((quest) => quest.duckytinId === person.id && quest.status === 'open') ?? null;
  const initial = person.name.trim().charAt(0).toUpperCase() || '?';
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: palette.cream,
        paddingTop: insets.top + 16,
        paddingHorizontal: 24,
        paddingBottom: insets.bottom + 24,
      }}>
      <BackButton onPress={() => router.back()} label="Back to Morning Reveal" />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 28 }}>
        <View style={{ alignItems: 'center', gap: 12 }}>
          <View style={{ width: 112, height: 112, alignItems: 'center', justifyContent: 'center' }}>
            <View
              style={{
                width: 112,
                height: 112,
                borderRadius: 56,
                borderWidth: 6,
                borderColor: palette.yellow,
                backgroundColor: palette.yellowSoft,
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <AppText size={28} weight="title">
                {initial}
              </AppText>
            </View>
            <View
              style={{
                position: 'absolute',
                right: -4,
                bottom: -4,
                width: 40,
                height: 40,
                borderRadius: 20,
                borderWidth: 2.5,
                borderColor: palette.border,
                backgroundColor: palette.cream,
                overflow: 'hidden',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <DuckyLook look={look} size={36} />
            </View>
          </View>
          <AppText size={28} weight="title" center>
            {person.name}
          </AppText>
          <AppText size={13} muted center>
            {reachOutAgeLine(person.lastContactAt, now)}
          </AppText>
        </View>
        {openQuest ? (
          <DailyQuestCard
            quest={openQuest}
            personName={person.name}
            onDone={() => {
              void repo.completeQuest(openQuest.id).then(() => refresh());
            }}
            onSnooze={() => {
              void repo.snoozeQuest(openQuest.id).then(() => refresh());
            }}
          />
        ) : null}
        <StickerCard>
          <View style={{ gap: 4 }}>
            <AppText size={13} muted>
              Last moment shared
            </AppText>
            <AppText size={18}>{last ? last.detail || last.title : 'A first hello is still waiting.'}</AppText>
          </View>
          <View
            style={{
              borderRadius: 24,
              borderWidth: 2.5,
              borderColor: palette.border,
              backgroundColor: palette.creamSoft,
              padding: 16,
              gap: 4,
            }}>
            <AppText size={13} muted>
              On {person.name.split(' ')[0]}&apos;s mind lately
            </AppText>
            <AppText size={18}>{mind ? mind.detail || mind.title : 'Nothing caught yet.'}</AppText>
          </View>
          <StickerButton
            label="Send a hi"
            onPress={() => {
              void repo.markSendOpened(person.id).then(async () => {
                try {
                  await Linking.openURL(`sms:?body=${encodeURIComponent(starter)}`);
                } catch {
                  // Web and simulators may not open Messages. The after-send ask still runs.
                }
                router.push({ pathname: '/after-send', params: { personId: person.id, tier: '2' } });
              });
            }}
          />
        </StickerCard>
      </View>
    </View>
  );
}
