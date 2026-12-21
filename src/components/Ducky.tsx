import { useEffect, useState } from 'react';
import { Animated, Image, type ImageStyle, type StyleProp } from 'react-native';

import { useReduceMotion } from '@/motion/useMotion';

export type DuckyPose = 'happy' | 'quack' | 'worried' | 'sleeping' | 'levelup' | 'hatching';

const mascot = require('@/assets/ducky/ducky-mascot.png');

const sources: Record<DuckyPose, number> = {
  happy: mascot,
  quack: mascot,
  worried: mascot,
  sleeping: mascot,
  levelup: mascot,
  hatching: mascot,
};

const labels: Record<DuckyPose, string> = {
  happy: 'Ducky, happy',
  quack: 'Ducky saying quack',
  worried: 'Ducky, worried',
  sleeping: 'Ducky, sleeping',
  levelup: 'Ducky, level up',
  hatching: 'Ducky hatching',
};

type DuckyProps = {
  pose?: DuckyPose;
  size?: number;
  style?: StyleProp<ImageStyle>;
};

/** Official pose art, shown whole. The app icon stays the transparent logo. */
export function Ducky({ pose = 'happy', size = 180, style }: DuckyProps) {
  const reduce = useReduceMotion();
  const [scale] = useState(() => new Animated.Value(1));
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
        source={sources[pose]}
        style={[{ width: size, height: size, resizeMode: 'contain' }, style]}
      />
    </Animated.View>
  );
}
