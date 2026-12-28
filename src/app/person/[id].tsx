import * as Linking from 'expo-linking';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable } from 'react-native';

import { DuckyLook } from '@/components/DuckyLook';
import { AppText, Button, Screen } from '@/components/ui';
import { useData } from '@/data/provider';
import { useLook } from '@/hooks/useLook';
import { gapLine, starterMessage, warmthLine } from '@/morning/reveal';

export default function PersonView() {
  const look = useLook();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { repo, snapshot } = useData();
  const [now] = useState(() => Date.now());
  const person = id ? snapshot.people.find((item) => item.id === id) ?? null : null;
  if (!person) {
    return (
      <Screen footer={<Button label="Back" onPress={() => router.replace('/(tabs)/today')} />}>
        <AppText>That person is not here.</AppText>
      </Screen>
    );
  }
  const memories = snapshot.memories.filter((memory) => memory.duckytinId === person.id);
  const thoughts = memories.filter((memory) => memory.source === 'thought');
  const last = [...memories].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
  const starter = starterMessage(person, snapshot.starters, snapshot.memories);
  return (
    <Screen
      footer={
        <>
          <Button
            label="Send"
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
          <Button label="Catch a thought" tone="outline" onPress={() => router.push('/(tabs)/catch')} />
        </>
      }>
      <Pressable accessibilityRole="button" onPress={() => router.back()}>
        <AppText weight="label">Back</AppText>
      </Pressable>
      <DuckyLook look={look} size={140} />
      <AppText size={32} weight="title">
        {person.name}
      </AppText>
      <AppText>{warmthLine(person, snapshot.memories)}</AppText>
      <AppText muted>{gapLine(person, now)}</AppText>
      {last ? (
        <>
          <AppText weight="label">Last moment</AppText>
          <AppText>{last.detail || last.title}</AppText>
        </>
      ) : null}
      {thoughts.length > 0 ? (
        <>
          <AppText weight="label">Caught thoughts</AppText>
          {thoughts.slice(0, 3).map((thought) => (
            <AppText key={thought.id}>{thought.detail}</AppText>
          ))}
        </>
      ) : null}
      <AppText weight="label">A starter, already written</AppText>
      <AppText>{starter}</AppText>
    </Screen>
  );
}
