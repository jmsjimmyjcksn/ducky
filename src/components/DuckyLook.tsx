import { Image, View } from 'react-native';

import { canWearHat, currentGrowthStage, type GrowthStage } from '@/companion/growth';
import { AppText } from '@/components/ui';
import { rewardById, type EquippedLook } from '@/rewards/catalog';

const sources: Record<GrowthStage, number> = {
  1: require('@/assets/redesign/cutout/hatchling.png'),
  2: require('@/assets/redesign/cutout/baby.png'),
  3: require('@/assets/redesign/cutout/young.png'),
  4: require('@/assets/redesign/cutout/teen.png'),
  5: require('@/assets/redesign/cutout/adult.png'),
};

export function DuckyLook({
  look,
  size = 180,
  rounded = false,
  stage,
}: {
  look: EquippedLook;
  size?: number;
  rounded?: boolean;
  stage?: GrowthStage;
}) {
  const growth = stage ?? currentGrowthStage();
  const hat = canWearHat(growth) && look.hat ? rewardById(look.hat) : null;
  const accessory = look.accessory ? rewardById(look.accessory) : null;
  const shoes = look.shoes ? rewardById(look.shoes) : null;
  const wings = look.wings ? rewardById(look.wings) : null;
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: rounded ? size / 2 : 0,
        overflow: 'visible',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <Image
        accessibilityLabel="Ducky"
        source={sources[growth]}
        style={{ width: size, height: size, resizeMode: 'contain' }}
      />
      {hat ? (
        <View style={{ position: 'absolute', top: size * 0.02 }}>
          <AppText size={Math.max(16, size * 0.16)}>{hat.glyph}</AppText>
        </View>
      ) : null}
      {accessory ? (
        <View style={{ position: 'absolute', top: size * 0.42, left: size * 0.12 }}>
          <AppText size={Math.max(14, size * 0.12)}>{accessory.glyph}</AppText>
        </View>
      ) : null}
      {wings ? (
        <View style={{ position: 'absolute', top: size * 0.46, right: size * 0.08 }}>
          <AppText size={Math.max(14, size * 0.12)}>{wings.glyph}</AppText>
        </View>
      ) : null}
      {shoes ? (
        <View style={{ position: 'absolute', bottom: size * 0.04 }}>
          <AppText size={Math.max(14, size * 0.12)}>{shoes.glyph}</AppText>
        </View>
      ) : null}
    </View>
  );
}
