import { Image, type ImageStyle, type StyleProp } from 'react-native';

import { useReduceMotion } from '@/motion/useMotion';

export type DuckyPose = 'happy' | 'celebrate' | 'curious' | 'listening' | 'sleepy' | 'sad';

const poseStyle: Record<DuckyPose, ImageStyle> = {
  happy: { transform: [{ rotate: '0deg' }] },
  celebrate: { transform: [{ rotate: '-8deg' }, { scale: 1.04 }] },
  curious: { transform: [{ rotate: '-10deg' }] },
  listening: { transform: [{ scale: 1.02 }] },
  sleepy: { transform: [{ rotate: '7deg' }, { scaleY: 0.96 }] },
  sad: { transform: [{ rotate: '5deg' }, { scaleY: 0.94 }] },
};

type DuckyProps = {
  pose?: DuckyPose;
  size?: number;
  style?: StyleProp<ImageStyle>;
};

/** The mascot is only the official transparent logo. Poses are transforms of that one image. */
export function Ducky({ pose = 'happy', size = 180, style }: DuckyProps) {
  const reduce = useReduceMotion();
  const transform = reduce ? poseStyle.happy : poseStyle[pose];
  return (
    <Image
      accessibilityLabel="Ducky"
      accessibilityRole="image"
      source={require('@/assets/brand/ducktin-logo-transparent.png')}
      style={[{ width: size, height: size * 0.8, resizeMode: 'contain' }, transform, style]}
    />
  );
}
