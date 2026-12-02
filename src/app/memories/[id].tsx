import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { AppText, Button, Card, Screen } from '@/components/ui';
import { strings } from '@/content/strings';
import { useData } from '@/data/provider';
import type { MemoryKind } from '@/data/types';
import { colors } from '@/theme/tokens';

const sections: { kind: MemoryKind; title: string }[] = [
  { kind: 'family', title: strings.familyPack },
  { kind: 'preference', title: strings.preferences },
  { kind: 'milestone', title: strings.milestones },
];

export default function MemoriesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { snapshot } = useData();
  const person = id ? snapshot.people.find((item) => item.id === id) ?? null : null;
  const memories = id ? snapshot.memories.filter((memory) => memory.duckytinId === id) : [];
  const quests = id ? snapshot.quests.filter((quest) => quest.duckytinId === id) : [];
  const [open, setOpen] = useState<MemoryKind>('family');
  return (
    <Screen footer={person ? <Button label={strings.tellAbout(person.name)} onPress={() => router.push('/(tabs)/talk')} /> : undefined}>
      <Pressable accessibilityRole="button" onPress={() => router.back()} style={{ minHeight: 44, justifyContent: 'center' }}>
        <AppText weight="label">Back</AppText>
      </Pressable>
      <AppText size={28} weight="title">
        {person ? `${person.name}` : strings.memories}
      </AppText>
      {sections.map((section) => {
        const rows = memories.filter((memory) => memory.kind === section.kind);
        const expanded = open === section.kind;
        return (
          <Pressable key={section.kind} accessibilityRole="button" onPress={() => setOpen(section.kind)}>
            <Card ink>
              <AppText weight="label">
                {section.title} · {rows.length}
              </AppText>
              {expanded
                ? rows.map((memory) => (
                    <AppText key={memory.id} color={colors.textSecondary}>
                      {memory.title}
                    </AppText>
                  ))
                : null}
            </Card>
          </Pressable>
        );
      })}
      <AppText size={13} weight="label" color={colors.textSecondary}>
        {strings.activeQuests} · {strings.openCount(quests.filter((quest) => quest.status === 'open').length)}
      </AppText>
      {quests.map((quest) => (
        <View key={quest.id}>
          <AppText weight="label">{quest.title}</AppText>
          <AppText size={13} color={colors.textSecondary}>
            {quest.status}
          </AppText>
        </View>
      ))}
    </Screen>
  );
}
