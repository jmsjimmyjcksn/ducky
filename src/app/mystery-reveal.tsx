import { router } from 'expo-router';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { StickerButton, StickerCard } from '@/components/sticker';
import { AppText } from '@/components/ui';
import { usePalette } from '@/theme/palette';

export default function MysteryRevealScreen() {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: palette.cream,
        paddingTop: insets.top + 24,
        paddingHorizontal: 24,
        paddingBottom: insets.bottom + 16,
      }}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 }}>
        <AppText size={64} center>
          🐤
        </AppText>
        <StickerCard style={{ alignItems: 'center' }}>
          <View
            style={{
              borderRadius: 999,
              borderWidth: 2,
              borderColor: palette.border,
              backgroundColor: palette.yellow,
              paddingHorizontal: 12,
              paddingVertical: 4,
            }}>
            <AppText size={13} weight="label">
              RARE
            </AppText>
          </View>
          <AppText size={24} weight="title" center>
            The box stays closed.
          </AppText>
          <AppText muted center>
            Cost and odds are not set yet, so no prize is rolled.
          </AppText>
        </StickerCard>
      </View>
      <View style={{ gap: 10 }}>
        <StickerButton label="Add to wardrobe" onPress={() => router.replace('/closet')} />
        <StickerButton label="Roll again" tone="secondary" onPress={() => router.replace('/mystery')} />
      </View>
    </View>
  );
}
