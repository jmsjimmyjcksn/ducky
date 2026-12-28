import { type ReactNode } from 'react';
import { Image, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { usePalette } from '@/theme/palette';

const ponds = {
  spring: require('@/assets/redesign/backgrounds/spring.webp'),
  winter: require('@/assets/redesign/backgrounds/winter.webp'),
  lonely: require('@/assets/redesign/backgrounds/lonely-rain.webp'),
  grown: require('@/assets/redesign/backgrounds/grown-sunset.webp'),
} as const;

export type PondKind = keyof typeof ponds;

export function PondStage({
  kind = 'spring',
  header,
  children,
  footer,
}: {
  kind?: PondKind;
  header?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const palette = usePalette();
  return (
    <View style={{ flex: 1, backgroundColor: palette.cream }}>
      <Image
        accessibilityIgnoresInvertColors
        source={ponds[kind]}
        resizeMode="cover"
        style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, width: '100%', height: '100%' }}
      />
      <View style={{ flex: 1, paddingTop: insets.top + 16, paddingHorizontal: 24, paddingBottom: 88 }}>
        <View style={{ alignItems: 'center', gap: 8 }}>{header}</View>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 }}>{children}</View>
        <View style={{ gap: 12, paddingBottom: 8 }}>{footer}</View>
      </View>
    </View>
  );
}
