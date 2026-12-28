import { Text, View } from 'react-native';

import { colors, fonts } from '@/theme/tokens';

const OFFSETS = [
  [-2, 0],
  [2, 0],
  [0, -2],
  [0, 2],
  [-2, -2],
  [2, -2],
  [-2, 2],
  [2, 2],
] as const;

export function OutlinedTitle({ children, size = 28 }: { children: string; size?: number }) {
  const textStyle = {
    fontFamily: fonts.rubik,
    fontSize: size,
    lineHeight: size * 1.12,
    textAlign: 'center' as const,
    letterSpacing: -0.3,
  };
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
      {OFFSETS.map(([x, y]) => (
        <Text
          key={`${x}:${y}`}
          accessibilityElementsHidden
          importantForAccessibility="no"
          style={[textStyle, { position: 'absolute', color: colors.text, transform: [{ translateX: x }, { translateY: y }] }]}>
          {children}
        </Text>
      ))}
      <Text style={[textStyle, { color: '#FFF9EB' }]}>{children}</Text>
    </View>
  );
}
