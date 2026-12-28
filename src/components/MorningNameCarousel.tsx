import { useMemo } from 'react';
import { Pressable, ScrollView, View, useWindowDimensions } from 'react-native';

import { StickerCard } from '@/components/sticker';
import { AppText } from '@/components/ui';
import { morningGapLine, type MorningPerson } from '@/morning/reveal';

export function MorningNameCarousel({
  people,
  now,
  selectedId,
  onChoose,
}: {
  people: MorningPerson[];
  now: number;
  selectedId?: string | null;
  onChoose: (personId: string) => void;
}) {
  const { width } = useWindowDimensions();
  const cardWidth = Math.min(280, width - 72);
  const looped = useMemo(() => {
    if (people.length < 2) {
      return people;
    }
    return Array.from({ length: 12 }, () => people).flat();
  }, [people]);
  const startX = people.length > 1 ? people.length * 6 * (cardWidth + 12) : 0;

  return (
    <ScrollView
      horizontal
      pagingEnabled={false}
      showsHorizontalScrollIndicator={false}
      decelerationRate="fast"
      snapToInterval={cardWidth + 12}
      contentOffset={{ x: startX, y: 0 }}
      contentContainerStyle={{ gap: 12, paddingHorizontal: 8 }}>
      {looped.map((person, index) => {
        const selected = person.id === selectedId;
        return (
          <Pressable
            key={`${person.id}-${index}`}
            accessibilityRole="button"
            accessibilityLabel={`Reach out to ${person.name}`}
            onPress={() => onChoose(person.id)}
            style={{ width: cardWidth }}>
            <StickerCard style={{ borderColor: selected ? undefined : undefined }}>
              <AppText size={20} weight="title">
                {person.name}
              </AppText>
              <AppText muted>{morningGapLine(person, now)}</AppText>
              <View>
                <AppText size={13} muted>
                  {selected ? 'Selected' : 'Tap to choose'}
                </AppText>
              </View>
            </StickerCard>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
