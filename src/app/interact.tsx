import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { DuckyLook } from '@/components/DuckyLook';
import { PondStage } from '@/components/PondStage';
import { BackButton, StagePill, StickerButton } from '@/components/sticker';
import { AppText } from '@/components/ui';
import { useGrowth } from '@/hooks/useGrowth';
import { useLook } from '@/hooks/useLook';
import { lookBackgroundColor } from '@/rewards/catalog';
import { usePalette } from '@/theme/palette';
import { stickerShadow } from '@/theme/tokens';

const lines = {
  pat: 'Hehe. That tickles.',
  snack: 'Yum! Warm crumbs.',
  play: 'Splash! Again!',
} as const;

export default function InteractScreen() {
  const look = useLook();
  const palette = usePalette();
  const [line, setLine] = useState<string>(lines.pat);
  const [bounce, setBounce] = useState(false);
  const stage = useGrowth();
  const act = (key: keyof typeof lines) => {
    setLine(lines[key]);
    setBounce(true);
    setTimeout(() => setBounce(false), 140);
  };
  return (
    <PondStage
      backgroundId={look.background}
      header={
        <View style={{ width: '100%' }}>
          <BackButton onPress={() => router.back()} label="Back to Ducky Companion Home" />
        </View>
      }
      footer={
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <View style={{ flex: 1 }}>
            <StickerButton label="Pat" onPress={() => act('pat')} />
          </View>
          <View style={{ flex: 1 }}>
            <StickerButton label="Snack" onPress={() => act('snack')} />
          </View>
          <View style={{ flex: 1 }}>
            <StickerButton label="Play" onPress={() => act('play')} />
          </View>
        </View>
      }>
      <View
        style={{
          borderRadius: 28,
          borderWidth: 3,
          borderColor: palette.border,
          backgroundColor: palette.creamCard,
          paddingHorizontal: 24,
          paddingVertical: 10,
          boxShadow: stickerShadow.card,
        }}>
        <AppText size={20} weight="title" center>
          {line}
        </AppText>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Ducky" onPress={() => act('pat')}>
        <View
          style={{
            width: 176,
            height: 176,
            borderRadius: 88,
            borderWidth: 3,
            borderColor: palette.border,
            backgroundColor: lookBackgroundColor(look.background),
            alignItems: 'center',
            justifyContent: 'center',
            transform: [{ translateY: bounce ? -8 : 0 }],
            boxShadow: stickerShadow.card,
          }}>
          <DuckyLook look={look} size={150} stage={stage} />
        </View>
      </Pressable>
      <StagePill label={`Stage ${stage}`} />
    </PondStage>
  );
}
