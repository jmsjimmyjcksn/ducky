import { View } from 'react-native';

import { StickerButton, StickerCard } from '@/components/sticker';
import { AppText } from '@/components/ui';
import type { Quest } from '@/data/types';

export function DailyQuestCard({
  quest,
  personName,
  onDone,
  onSnooze,
}: {
  quest: Quest;
  personName: string;
  onDone: () => void;
  onSnooze: () => void;
}) {
  return (
    <StickerCard>
      <AppText size={13} weight="label" muted>
        Today&apos;s quest
      </AppText>
      <AppText size={20} weight="title">
        {quest.title}
      </AppText>
      <AppText muted>
        For {personName}. A small offer, never a requirement.
      </AppText>
      <View style={{ gap: 8 }}>
        <StickerButton label="I did this" onPress={onDone} />
        <StickerButton label="Not today" tone="secondary" onPress={onSnooze} />
      </View>
    </StickerCard>
  );
}
