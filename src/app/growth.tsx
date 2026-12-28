import { router } from 'expo-router';
import { Image, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DuckyLook } from '@/components/DuckyLook';
import { BackButton, StickerButton, StickerCard } from '@/components/sticker';
import { AppText } from '@/components/ui';
import { GROWTH_STAGES } from '@/companion/growth';
import { useGrowth } from '@/hooks/useGrowth';
import { useLook } from '@/hooks/useLook';
import { lookBackgroundColor } from '@/rewards/catalog';
import { usePalette } from '@/theme/palette';
import { stickerShadow } from '@/theme/tokens';

export default function GrowthScreen() {
  const look = useLook();
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const stage = useGrowth();
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: lookBackgroundColor(look.background),
        paddingTop: insets.top + 16,
        paddingHorizontal: 24,
        paddingBottom: insets.bottom + 16,
        gap: 16,
      }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <BackButton onPress={() => router.back()} label="Back to Ducky Companion Home" />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Album"
          onPress={() => router.push('/album')}
          style={{
            borderRadius: 999,
            borderWidth: 2.5,
            borderColor: palette.border,
            backgroundColor: palette.creamCard,
            paddingHorizontal: 14,
            paddingVertical: 8,
            boxShadow: stickerShadow.chip,
          }}>
          <AppText size={13} weight="label">
            Album
          </AppText>
        </Pressable>
      </View>
      <AppText size={28} weight="title" center>
        Watch Ducky grow.
      </AppText>
      <View style={{ alignItems: 'center', gap: 8 }}>
        <View
          style={{
            width: 176,
            height: 176,
            borderRadius: 88,
            borderWidth: 3,
            borderColor: palette.border,
            backgroundColor: palette.yellowSoft,
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: stickerShadow.card,
          }}>
          <DuckyLook look={look} size={144} stage={stage} />
        </View>
        <View
          style={{
            borderRadius: 999,
            borderWidth: 2.5,
            borderColor: palette.border,
            backgroundColor: palette.yellow,
            paddingHorizontal: 14,
            paddingVertical: 4,
          }}>
          <AppText size={13} weight="label">
            Stage {stage}
          </AppText>
        </View>
      </View>
      <StickerCard style={{ padding: 16 }}>
        <View style={{ borderRadius: 20, borderWidth: 2, borderColor: palette.border, overflow: 'hidden', backgroundColor: palette.cream }}>
          <Image
            accessibilityLabel="Ducky five-stage growth lineup from Stage 1 to Stage 5"
            source={require('@/assets/redesign/cutout/lineup.png')}
            style={{ width: '100%', height: 144, resizeMode: 'contain' }}
          />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {GROWTH_STAGES.map((item) => {
            const done = item.stage < stage;
            const current = item.stage === stage;
            return (
              <View key={item.stage} style={{ alignItems: 'center', gap: 4, flex: 1 }}>
                <View
                  style={{
                    width: current ? 44 : 32,
                    height: current ? 44 : 32,
                    borderRadius: 22,
                    borderWidth: current ? 3 : 2.5,
                    borderColor: current || done ? palette.border : palette.textSecondary,
                    borderStyle: item.stage === stage + 1 ? 'dashed' : 'solid',
                    backgroundColor: done || current ? palette.yellow : palette.creamSoft,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                  <AppText size={13} weight="label">
                    {done ? '✓' : item.stage}
                  </AppText>
                </View>
                <AppText size={12} weight={current ? 'label' : 'body'} muted={!current}>
                  Stage {item.stage}
                </AppText>
              </View>
            );
          })}
        </View>
      </StickerCard>
      <View style={{ gap: 8 }}>
        <View
          style={{
            height: 20,
            borderRadius: 999,
            borderWidth: 3,
            borderColor: palette.border,
            backgroundColor: palette.creamSoft,
            overflow: 'hidden',
            padding: 2,
          }}>
          <View style={{ width: '60%', height: '100%', borderRadius: 999, backgroundColor: palette.yellow }} />
        </View>
        <AppText size={15} muted center>
          Grows with completed quests and returned postcards.
        </AppText>
      </View>
      <View style={{ marginTop: 'auto' }}>
        <StickerButton label="Back to Ducky" onPress={() => router.replace('/(tabs)/ducky')} />
      </View>
    </View>
  );
}
