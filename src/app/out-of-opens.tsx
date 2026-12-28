import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DuckyLook } from '@/components/DuckyLook';
import { BackButton, FeatherPill, StickerButton } from '@/components/sticker';
import { AppText } from '@/components/ui';
import { useData } from '@/data/provider';
import { useLook } from '@/hooks/useLook';
import { usePalette } from '@/theme/palette';
import { stickerShadow } from '@/theme/tokens';

export default function OutOfOpensScreen() {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const look = useLook();
  const { snapshot } = useData();
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: palette.cream,
        paddingTop: insets.top + 16,
        paddingHorizontal: 24,
        paddingBottom: insets.bottom + 16,
        gap: 16,
      }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <BackButton onPress={() => router.replace('/mystery')} label="Back to Mystery Box" />
        <FeatherPill amount={snapshot.profile.feathers} />
      </View>
      <View style={{ alignItems: 'center', gap: 8 }}>
        <DuckyLook look={look} size={144} />
        <AppText size={24} weight="title" center>
          Out of opens — Ducky&apos;s resting.
        </AppText>
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push('/voice/record')}
        style={{
          borderRadius: 24,
          borderWidth: 3,
          borderColor: palette.border,
          backgroundColor: palette.creamCard,
          padding: 16,
          boxShadow: stickerShadow.chip,
        }}>
        <AppText>Do a Debrief — earn an open</AppText>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.replace('/(tabs)/today')}
        style={{
          borderRadius: 24,
          borderWidth: 3,
          borderColor: palette.border,
          backgroundColor: palette.creamCard,
          padding: 16,
          boxShadow: stickerShadow.chip,
        }}>
        <AppText>Finish today&apos;s quest — earn an open</AppText>
      </Pressable>
      <View
        style={{
          borderRadius: 24,
          borderWidth: 2.5,
          borderColor: palette.border,
          backgroundColor: palette.creamSoft,
          padding: 16,
        }}>
        <AppText muted>A fresh open tomorrow at 9 AM</AppText>
      </View>
      <StickerButton label="See Plus" onPress={() => router.push('/spots')} />
      <View
        style={{
          borderRadius: 24,
          borderWidth: 3,
          borderColor: palette.border,
          backgroundColor: palette.yellowSoft,
          padding: 16,
          boxShadow: stickerShadow.chip,
        }}>
        <AppText weight="label">A Debrief or today&apos;s quest can add an open.</AppText>
        <AppText size={13} muted>
          Plus is $4.99 a month. Restore Purchases stays on the Plus screen. Paid mystery reloads are not sold here.
        </AppText>
      </View>
    </View>
  );
}
