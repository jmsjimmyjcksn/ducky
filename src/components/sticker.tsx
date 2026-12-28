import { type ReactNode } from 'react';
import { Pressable, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { hapticImpact } from '@/motion/useMotion';
import { usePalette } from '@/theme/palette';
import { colors, fonts, stickerShadow } from '@/theme/tokens';
import { ImpactFeedbackStyle } from 'expo-haptics';

export function StickerButton({
  label,
  onPress,
  tone = 'primary',
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  tone?: 'primary' | 'secondary';
  disabled?: boolean;
}) {
  const palette = usePalette();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={() => {
        void hapticImpact(tone === 'primary' ? ImpactFeedbackStyle.Medium : ImpactFeedbackStyle.Light);
        onPress();
      }}
      style={({ pressed }) => ({
        minHeight: 56,
        borderRadius: 999,
        borderWidth: 3,
        borderColor: palette.border,
        backgroundColor: tone === 'primary' ? palette.yellow : palette.creamCard,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 18,
        opacity: disabled ? 0.55 : 1,
        transform: [{ translateY: pressed ? 3 : 0 }],
        boxShadow: pressed ? '0 1px 0 #261710' : stickerShadow.button,
      })}>
      <Text
        style={{
          fontFamily: fonts.jakartaBold,
          fontSize: 17,
          lineHeight: 22,
          color: colors.text,
          textAlign: 'center',
        }}>
        {label}
      </Text>
    </Pressable>
  );
}

export function StickerCard({
  children,
  style,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const palette = usePalette();
  return (
    <View
      style={[
        {
          width: '100%',
          borderRadius: 28,
          borderWidth: 3,
          borderColor: palette.border,
          backgroundColor: palette.creamCard,
          padding: 24,
          gap: 16,
          boxShadow: stickerShadow.card,
        },
        style,
      ]}>
      {children}
    </View>
  );
}

export function BackButton({ onPress, label = 'Back' }: { onPress: () => void; label?: string }) {
  const palette = usePalette();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => ({
        width: 48,
        height: 48,
        borderRadius: 24,
        borderWidth: 3,
        borderColor: palette.border,
        backgroundColor: palette.creamCard,
        alignItems: 'center',
        justifyContent: 'center',
        transform: [{ translateY: pressed ? 2 : 0 }],
        boxShadow: pressed ? '0 1px 0 #261710' : stickerShadow.chip,
      })}>
      <Text style={{ fontFamily: fonts.jakartaBold, fontSize: 22, color: palette.text, marginTop: -2 }}>←</Text>
    </Pressable>
  );
}

export function FeatherPill({ amount }: { amount: number }) {
  const palette = usePalette();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        borderRadius: 999,
        borderWidth: 3,
        borderColor: palette.border,
        backgroundColor: palette.creamCard,
        paddingHorizontal: 14,
        paddingVertical: 8,
        boxShadow: stickerShadow.chip,
      }}>
      <Text style={{ fontSize: 14 }}>🪶</Text>
      <Text style={{ fontFamily: fonts.jakartaBold, fontSize: 13, color: palette.text }}>{amount} feathers</Text>
    </View>
  );
}

export function StagePill({ label, onPress }: { label: string; onPress?: () => void }) {
  const palette = usePalette();
  const body = (
    <View
      style={{
        borderRadius: 999,
        borderWidth: 2.5,
        borderColor: palette.border,
        backgroundColor: palette.creamCard,
        paddingHorizontal: 16,
        paddingVertical: 6,
        boxShadow: stickerShadow.chip,
      }}>
      <Text style={{ fontFamily: fonts.jakartaBold, fontSize: 13, color: palette.text }}>{label}</Text>
    </View>
  );
  if (!onPress) {
    return body;
  }
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}>
      {body}
    </Pressable>
  );
}

export function PostcardToggle({
  value,
  onValueChange,
  label,
}: {
  value: boolean;
  onValueChange: (next: boolean) => void;
  label: string;
}) {
  const palette = usePalette();
  return (
    <View style={{ width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
      <Text style={{ flex: 1, fontFamily: fonts.jakarta, fontSize: 13, lineHeight: 18, color: palette.textSecondary }}>{label}</Text>
      <Pressable
        accessibilityRole="switch"
        accessibilityState={{ checked: value }}
        accessibilityLabel={label}
        onPress={() => onValueChange(!value)}
        style={{
          width: 48,
          height: 28,
          borderRadius: 999,
          borderWidth: 2.5,
          borderColor: palette.border,
          backgroundColor: value ? palette.yellow : palette.creamSoft,
          padding: 2,
          justifyContent: 'center',
        }}>
        <View
          style={{
            width: 16,
            height: 16,
            borderRadius: 8,
            backgroundColor: palette.text,
            transform: [{ translateX: value ? 20 : 0 }],
          }}
        />
      </Pressable>
    </View>
  );
}
