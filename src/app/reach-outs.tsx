import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackButton, StickerCard } from '@/components/sticker';
import { AppText } from '@/components/ui';
import { useData } from '@/data/provider';
import { daysSinceReachOut, reachOutAgeLine } from '@/game/rules';
import { usePalette } from '@/theme/palette';
import { stickerShadow } from '@/theme/tokens';

function freshness(days: number | null): number {
  if (days === null) {
    return 0.08;
  }
  return Math.max(0.08, 1 - Math.min(days, 28) / 28);
}

export default function ReachOutsScreen() {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const { snapshot } = useData();
  const [now] = useState(() => Date.now());
  const people = [...snapshot.people].sort((left, right) => {
    const leftDays = daysSinceReachOut(left.lastContactAt, now) ?? 9999;
    const rightDays = daysSinceReachOut(right.lastContactAt, now) ?? 9999;
    return rightDays - leftDays;
  });
  return (
    <View style={{ flex: 1, backgroundColor: palette.cream, paddingTop: insets.top + 16 }}>
      <View style={{ paddingHorizontal: 24, gap: 12, paddingBottom: 8 }}>
        <BackButton onPress={() => router.back()} label="Back" />
        <AppText size={28} weight="title">
          Reach-outs
        </AppText>
        <AppText muted>How long since you last reached out. A longer yellow bar means more recent.</AppText>
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 120, gap: 12 }}>
        {people.length === 0 ? (
          <StickerCard>
            <AppText>Add someone to the pond and their reach-out bar will show up here.</AppText>
          </StickerCard>
        ) : (
          people.map((person) => {
            const days = daysSinceReachOut(person.lastContactAt, now);
            const width = `${Math.round(freshness(days) * 100)}%` as `${number}%`;
            return (
              <Pressable
                key={person.id}
                accessibilityRole="button"
                accessibilityLabel={`${person.name}. ${reachOutAgeLine(person.lastContactAt, now)}`}
                onPress={() => router.push(`/person/${person.id}`)}>
                <StickerCard>
                  <AppText size={18} weight="title">
                    {person.name}
                  </AppText>
                  <AppText muted>{reachOutAgeLine(person.lastContactAt, now)}</AppText>
                  <View
                    style={{
                      height: 18,
                      borderRadius: 999,
                      borderWidth: 2,
                      borderColor: palette.border,
                      backgroundColor: palette.creamSoft,
                      overflow: 'hidden',
                    }}>
                    <View
                      style={{
                        width,
                        height: '100%',
                        backgroundColor: palette.yellow,
                        boxShadow: stickerShadow.chip,
                      }}
                    />
                  </View>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    {['4w', '3w', '2w', '1w', 'now'].map((mark) => (
                      <AppText key={mark} size={11} muted>
                        {mark}
                      </AppText>
                    ))}
                  </View>
                </StickerCard>
              </Pressable>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}
