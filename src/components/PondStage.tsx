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
      <View style={{ flex: 1, paddingTop: insets.top + 12, paddingHorizontal: 20 }}>
        <View style={{ minHeight: '22%', justifyContent: 'flex-start', gap: 8 }}>{header}</View>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>{children}</View>
        <View
          style={{
            minHeight: '20%',
            justifyContent: 'flex-end',
            paddingBottom: 12,
            gap: 8,
            backgroundColor: palette.cream,
            marginHorizontal: -20,
            paddingHorizontal: 20,
            paddingTop: 12,
          }}>
          {footer}
        </View>
      </View>
    </View>
  );
}
