import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import { AppText, Badge, Card, ChoiceChip, Field, Screen } from '@/components/ui';
import { loreLabels, strings } from '@/content/strings';
import { useData } from '@/data/provider';
import type { LoreKind } from '@/data/types';
import { TAB_LABELS } from '@/fun/config';
import { usePalette } from '@/theme/palette';

const FILTERS = ['All', 'Moments', 'Birthdays', 'Likes'] as const;

function matchesFilter(kind: LoreKind, filter: (typeof FILTERS)[number]): boolean {
  if (filter === 'All') {
    return true;
  }
  if (filter === 'Birthdays') {
    return kind === 'birthday';
  }
  if (filter === 'Likes') {
    return kind === 'like' || kind === 'preference';
  }
  return kind === 'event' || kind === 'milestone' || kind === 'win' || kind === 'note' || kind === 'joke';
}

function relativeDay(iso: string, now: number): string {
  const days = Math.max(0, Math.floor((now - Date.parse(iso)) / 86_400_000));
  if (days === 0) {
    return 'Today';
  }
  if (days === 1) {
    return 'Yesterday';
  }
  return `${days} days ago`;
}

export default function MemoriesScreen() {
  const palette = usePalette();
  const { snapshot } = useData();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const [query, setQuery] = useState('');
  const [now] = useState(() => Date.now());
  const peopleById = useMemo(() => new Map(snapshot.people.map((person) => [person.id, person])), [snapshot.people]);
  const memories = snapshot.memories.filter((memory) => {
    const person = peopleById.get(memory.duckytinId);
    const haystack = `${person?.name ?? ''} ${memory.title} ${memory.detail}`.toLowerCase();
    return matchesFilter(memory.kind, filter) && haystack.includes(query.trim().toLowerCase());
  });
  const grouped = useMemo(() => {
    const buckets = new Map<string, typeof memories>();
    for (const memory of memories) {
      const list = buckets.get(memory.duckytinId) ?? [];
      list.push(memory);
      buckets.set(memory.duckytinId, list);
    }
    return [...buckets.entries()];
  }, [memories]);
  return (
    <Screen tabbed>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <AppText size={32} weight="display">
          {TAB_LABELS.memories}
        </AppText>
        <Badge label={`${snapshot.memories.length} saved`} />
      </View>
      <Field value={query} onChangeText={setQuery} placeholder="Search by person or detail" />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {FILTERS.map((item) => (
          <ChoiceChip key={item} label={item} selected={filter === item} onPress={() => setFilter(item)} />
        ))}
      </View>
      <Pressable accessibilityRole="button" onPress={() => router.push('/(tabs)/talk')}>
        <Card accent>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <View style={{ flex: 1, gap: 4 }}>
              <AppText size={18} weight="label">
                Ducky keeps every detail
              </AppText>
              <AppText size={14}>Debrief after a chat to save new lore.</AppText>
            </View>
            <View style={{ borderRadius: 999, backgroundColor: palette.text, paddingHorizontal: 16, paddingVertical: 8 }}>
              <AppText size={14} weight="label" color={palette.white}>
                Add
              </AppText>
            </View>
          </View>
        </Card>
      </Pressable>
      {memories.length === 0 ? (
        <Card>
          <AppText weight="label">{strings.loreEmpty}</AppText>
          <AppText muted>Tell Ducky about someone and their memories land here.</AppText>
        </Card>
      ) : (
        grouped.map(([personId, rows]) => {
          const person = peopleById.get(personId);
          return (
            <View key={personId} style={{ gap: 12 }}>
              {rows.map((memory) => (
                <Pressable key={memory.id} accessibilityRole="button" onPress={() => router.push(`/memories/${personId}`)}>
                  <Card>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <View
                          style={{
                            width: 32,
                            height: 32,
                            borderRadius: 16,
                            backgroundColor: palette.yellow,
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}>
                          <AppText size={12} weight="label">
                            {(person?.name ?? '?').slice(0, 1).toUpperCase()}
                          </AppText>
                        </View>
                        <AppText size={18} weight="label">
                          {person?.name ?? 'Someone'}
                        </AppText>
                      </View>
                      <Badge
                        label={person?.groupName ?? 'Friend'}
                        tone={person?.groupName === 'Family' ? 'blush' : person?.groupName === 'Inner Nest' ? 'charcoal' : 'cream'}
                      />
                    </View>
                    <AppText size={14}>{memory.detail || memory.title}</AppText>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                      <AppText size={12} muted>
                        {loreLabels[memory.kind] ?? memory.kind}
                      </AppText>
                      <AppText size={12} muted>
                        {relativeDay(memory.createdAt, now)}
                      </AppText>
                    </View>
                  </Card>
                </Pressable>
              ))}
            </View>
          );
        })
      )}
    </Screen>
  );
}
