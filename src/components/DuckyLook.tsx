import { Image, View } from 'react-native';

import { AppText } from '@/components/ui';
import { BACKGROUND_COLORS, rewardById, type EquippedLook } from '@/rewards/catalog';
import { usePalette } from '@/theme/palette';

export function DuckyLook({
  look,
  size = 180,
  rounded = true,
}: {
  look: EquippedLook;
  size?: number;
  rounded?: boolean;
}) {
  const palette = usePalette();
  const background = BACKGROUND_COLORS[look.background] ?? palette.white;
  const dark = look.background === 'starlight-pond';
  const hat = look.hat ? rewardById(look.hat) : null;
  const accessory = look.accessory ? rewardById(look.accessory) : null;
  const shoes = look.shoes ? rewardById(look.shoes) : null;
  const wings = look.wings ? rewardById(look.wings) : null;
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: rounded ? size / 2 : 24,
        backgroundColor: background,
        borderWidth: 2,
        borderColor: palette.white,
        overflow: 'hidden',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      {look.background === 'morning-pond' ? (
        <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: size * 0.28, backgroundColor: '#9ED4EA' }} />
      ) : null}
      {look.background === 'golden-hour-reeds' ? (
        <View style={{ position: 'absolute', bottom: 10, left: 16, width: 6, height: size * 0.28, borderRadius: 3, backgroundColor: '#C9842A' }} />
      ) : null}
      {look.background === 'lily-pad-meadow' ? (
        <View style={{ position: 'absolute', bottom: 18, right: 22, width: 28, height: 12, borderRadius: 10, backgroundColor: '#7FBF6A' }} />
      ) : null}
      {look.background === 'starlight-pond' ? (
        <View style={{ position: 'absolute', top: 12, right: 16 }}>
          <AppText size={12} color="#FFD447">
            ✦
          </AppText>
        </View>
      ) : null}
      <Image
        accessibilityLabel="Ducky"
        source={require('@/assets/ducky/ducky-mascot.png')}
        style={{ width: size * 0.78, height: size * 0.78, resizeMode: 'contain' }}
      />
      {hat ? (
        <View style={{ position: 'absolute', top: size * 0.08 }}>
          <AppText size={Math.max(16, size * 0.16)}>{hat.glyph}</AppText>
        </View>
      ) : null}
      {accessory ? (
        <View style={{ position: 'absolute', top: size * 0.42, left: size * 0.18 }}>
          <AppText size={Math.max(14, size * 0.12)}>{accessory.glyph}</AppText>
        </View>
      ) : null}
      {wings ? (
        <View style={{ position: 'absolute', top: size * 0.46, right: size * 0.1 }}>
          <AppText size={Math.max(14, size * 0.12)}>{wings.glyph}</AppText>
        </View>
      ) : null}
      {shoes ? (
        <View style={{ position: 'absolute', bottom: size * 0.08 }}>
          <AppText size={Math.max(14, size * 0.12)} color={dark ? palette.white : undefined}>
            {shoes.glyph}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}
