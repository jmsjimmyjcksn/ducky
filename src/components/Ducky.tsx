import { useEffect, useState } from 'react';
import { Animated, Image, type ImageStyle, type StyleProp } from 'react-native';

import { currentGrowthStage, type GrowthStage } from '@/companion/growth';
import { useReduceMotion } from '@/motion/useMotion';

export type DuckyPose = 'happy' | 'quack' | 'worried' | 'sleeping' | 'levelup' | 'hatching';

const sources: Record<GrowthStage, number> = {
  1: require('@/assets/redesign/cutout/hatchling.png'),
  2: require('@/assets/redesign/cutout/baby.png'),
  3: require('@/assets/redesign/cutout/young.png'),
  4: require('@/assets/redesign/cutout/teen.png'),
  5: require('@/assets/redesign/cutout/adult.png'),
};

const labels: Record<DuckyPose, string> = {
  happy: 'Ducky',
  quack: 'Ducky',
  worried: 'Ducky',
  sleeping: 'Ducky',
  levelup: 'Ducky',
  hatching: 'Ducky hatching',
};

type DuckyProps = {
  pose?: DuckyPose;
  size?: number;
  stage?: GrowthStage;
  style?: StyleProp<ImageStyle>;
};

/** Canonical logo and growth art. Mood sheets are not used. */
export function Ducky({ pose = 'happy', size = 180, stage, style }: DuckyProps) {
  const reduce = useReduceMotion();
  const [scale] = useState(() => new Animated.Value(1));
  const growth = stage ?? (pose === 'hatching' ? 1 : currentGrowthStage());
  useEffect(() => {
    if (reduce) {
      scale.setValue(1);
      return;
    }
    scale.setValue(0.94);
    Animated.timing(scale, { toValue: 1, duration: 420, useNativeDriver: true }).start();
  }, [pose, reduce, scale]);
  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Image
        accessibilityLabel={labels[pose]}
        accessibilityRole="image"
        source={sources[growth]}
        style={[{ width: size, height: size, resizeMode: 'contain' }, style]}
      />
    </Animated.View>
  );
}
