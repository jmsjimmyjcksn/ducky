import { type ReactNode } from 'react';
import { Image, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { lookBackgroundColor } from '@/rewards/catalog';

const ponds = {
  spring: require('@/assets/redesign/backgrounds/spring.webp'),
  winter: require('@/assets/redesign/backgrounds/winter.webp'),
  lonely: require('@/assets/redesign/backgrounds/lonely-rain.webp'),
  grown: require('@/assets/redesign/backgrounds/grown-sunset.webp'),
} as const;

const BACKGROUND_ART: Record<string, keyof typeof ponds> = {
  'morning-pond': 'spring',
  'golden-hour-reeds': 'grown',
  'lily-pad-meadow': 'spring',
  'cozy-sunset': 'grown',
  'starlight-pond': 'winter',
};

export type PondKind = keyof typeof ponds;

export function PondStage({
  kind,
  backgroundId = 'quiet-white',
  header,
  children,
  footer,
}: {
  kind?: PondKind;
  backgroundId?: string;
  header?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const fill = lookBackgroundColor(backgroundId);
  const art = kind ?? BACKGROUND_ART[backgroundId];
  const showArt = Boolean(art) && backgroundId !== 'quiet-white';
  return (
    <View style={{ flex: 1, backgroundColor: fill }}>
      {showArt && art ? (
        <Image
          accessibilityIgnoresInvertColors
          source={ponds[art]}
          resizeMode="cover"
          style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, width: '100%', height: '100%' }}
        />
      ) : null}
      <View style={{ flex: 1, paddingTop: insets.top + 16, paddingHorizontal: 24, paddingBottom: 88 }}>
        <View style={{ alignItems: 'center', gap: 8 }}>{header}</View>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 }}>{children}</View>
        <View style={{ gap: 12, paddingBottom: 8 }}>{footer}</View>
      </View>
    </View>
  );
}
