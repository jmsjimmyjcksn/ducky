import { router, useLocalSearchParams } from 'expo-router';
import { Image, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { StickerButton } from '@/components/sticker';
import { AppText } from '@/components/ui';
import { currentGrowthStage } from '@/companion/growth';
import { useData } from '@/data/provider';
import { usePalette } from '@/theme/palette';
import { stickerShadow } from '@/theme/tokens';

export default function PostcardSentScreen() {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const { personId } = useLocalSearchParams<{ personId?: string }>();
  const { snapshot } = useData();
  const person = snapshot.people.find((item) => item.id === personId);
  const stage = currentGrowthStage();
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: palette.cream,
        paddingTop: insets.top + 24,
        paddingHorizontal: 24,
        paddingBottom: insets.bottom + 16,
      }}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
        <View
          style={{
            width: 224,
            borderRadius: 24,
            borderWidth: 3,
            borderColor: palette.border,
            overflow: 'hidden',
            backgroundColor: palette.creamCard,
            boxShadow: stickerShadow.card,
          }}>
          <Image
            accessibilityLabel="Ducky holding up a postcard"
            source={require('@/assets/redesign/postcards/returned.webp')}
            style={{ width: '100%', height: 224, resizeMode: 'cover' }}
          />
        </View>
        <AppText size={28} weight="title" center>
          Your postcard is saved.
        </AppText>
        <AppText size={15} muted center>
          {person ? `Kept for ${person.name} on this phone.` : 'Kept on this phone.'}
        </AppText>
        <View
          style={{
            borderRadius: 999,
            borderWidth: 2.5,
            borderColor: palette.border,
            backgroundColor: palette.yellow,
            paddingHorizontal: 14,
            paddingVertical: 6,
          }}>
          <AppText size={13} weight="label">
            Stage {stage}
          </AppText>
        </View>
      </View>
      <StickerButton label="Back to Ducky" onPress={() => router.replace('/(tabs)/ducky')} />
    </View>
  );
}
