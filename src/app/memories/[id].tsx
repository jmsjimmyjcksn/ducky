import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable } from 'react-native';

import { AppText, Button, Card, Screen } from '@/components/ui';
import { loreLabels, strings } from '@/content/strings';
import { useData } from '@/data/provider';
import type { LoreKind } from '@/data/types';

export default function MemoriesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { snapshot } = useData();
  const person = id ? snapshot.people.find((item) => item.id === id) ?? null : null;
  const memories = id ? snapshot.memories.filter((memory) => memory.duckytinId === id) : [];
  const kinds = [...new Set(memories.map((memory) => memory.kind))];
  const [open, setOpen] = useState<LoreKind | null>(kinds[0] ?? null);
  return (
    <Screen footer={person ? <Button label={strings.tellAbout(person.name)} onPress={() => router.push('/voice/record')} /> : undefined}>
      <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => router.back()} style={{ minHeight: 44, justifyContent: 'center' }}>
        <AppText weight="label">Back</AppText>
      </Pressable>
      <AppText size={28} weight="title">
        {person ? `${person.name} · ${strings.loreTitle}` : strings.loreTitle}
      </AppText>
      {memories.length === 0 ? <AppText muted>{strings.loreEmpty}</AppText> : null}
      {kinds.map((kind) => {
        const rows = memories.filter((memory) => memory.kind === kind);
        const expanded = open === kind;
        return (
          <Pressable key={kind} accessibilityRole="button" onPress={() => setOpen(kind)}>
            <Card ink>
              <AppText weight="label">
                {loreLabels[kind] ?? kind} · {rows.length}
              </AppText>
              {expanded
                ? rows.map((memory) => (
                    <AppText key={memory.id} muted>
                      {memory.title}
                      {memory.aboutDate ? ` · ${memory.aboutDate}` : ''}
                    </AppText>
                  ))
                : null}
            </Card>
          </Pressable>
        );
      })}
    </Screen>
  );
}
