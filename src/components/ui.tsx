import * as Clipboard from 'expo-clipboard';
import { type ReactNode, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { strings } from '@/content/strings';
import { hapticImpact, hapticSelection } from '@/motion/useMotion';
import { usePalette } from '@/theme/palette';
import { colors, fonts, radius, space } from '@/theme/tokens';
import { ImpactFeedbackStyle } from 'expo-haptics';

export function AppText({
  children,
  size = 17,
  weight = 'body',
  color,
  center,
  muted = false,
}: {
  children: ReactNode;
  size?: number;
  weight?: 'body' | 'title' | 'label';
  color?: string;
  center?: boolean;
  muted?: boolean;
}) {
  const palette = usePalette();
  const family = weight === 'title' ? fonts.anton : weight === 'label' ? fonts.archivoBold : fonts.inter;
  return (
    <Text
      style={{
        color: color ?? (muted ? palette.textSecondary : palette.text),
        fontFamily: family,
        fontSize: size,
        lineHeight: weight === 'title' ? size * 1.05 : size * 1.35,
        textAlign: center ? 'center' : 'left',
        letterSpacing: weight === 'title' ? 0.2 : 0,
      }}>
      {children}
    </Text>
  );
}

export function Screen({
  children,
  footer,
  tabbed = false,
}: {
  children: ReactNode;
  footer?: ReactNode;
  tabbed?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const palette = usePalette();
  return (
    <View style={{ flex: 1, backgroundColor: palette.background }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: space.screen,
          paddingTop: insets.top + 8,
          paddingBottom: (footer ? 16 : insets.bottom + 24) + (tabbed ? 12 : 0),
          gap: 12,
        }}>
        {children}
      </ScrollView>
      {footer ? (
        <View style={{ paddingHorizontal: space.screen, paddingTop: 8, paddingBottom: tabbed ? 8 : insets.bottom + 12, gap: 8, backgroundColor: palette.background }}>
          {footer}
        </View>
      ) : null}
    </View>
  );
}

export function Button({
  label,
  onPress,
  tone = 'primary',
}: {
  label: string;
  onPress: () => void;
  tone?: 'primary' | 'outline' | 'ghost';
}) {
  const palette = usePalette();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => {
        void hapticImpact(tone === 'primary' ? ImpactFeedbackStyle.Medium : ImpactFeedbackStyle.Light);
        onPress();
      }}
      style={({ pressed }) => [
        styles.button,
        tone === 'primary' && {
          backgroundColor: palette.yellow,
          borderColor: colors.text,
          transform: [{ translateY: pressed ? 4 : 0 }],
        },
        tone === 'outline' && {
          backgroundColor: palette.background,
          borderColor: palette.text,
        },
        tone === 'ghost' && {
          backgroundColor: 'transparent',
          borderColor: 'transparent',
          minHeight: space.target,
        },
      ]}>
      <AppText size={18} weight="label" center color={tone === 'primary' ? colors.text : undefined}>
        {label}
      </AppText>
    </Pressable>
  );
}

export function Card({ children, ink = false }: { children: ReactNode; ink?: boolean }) {
  const palette = usePalette();
  return (
    <View
      style={{
        backgroundColor: ink ? palette.background : palette.surface,
        borderRadius: radius.card,
        borderWidth: ink ? 2 : 1.5,
        borderColor: ink ? palette.text : palette.hairline,
        padding: 16,
      }}>
      {children}
    </View>
  );
}

export function FeatherChip({ amount }: { amount: number }) {
  const palette = usePalette();
  return (
    <View style={[styles.chip, { backgroundColor: palette.yellow, borderColor: colors.text }]}>
      <AppText size={13} weight="label" color={colors.text}>
        +{amount}
      </AppText>
    </View>
  );
}

export function ChoiceChip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  const palette = usePalette();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={() => {
        void hapticSelection();
        onPress();
      }}
      style={[
        styles.choice,
        {
          backgroundColor: selected ? palette.text : palette.background,
          borderColor: selected ? palette.text : palette.hairline,
        },
      ]}>
      <AppText size={16} weight="label" color={selected ? palette.background : palette.text}>
        {label}
      </AppText>
    </Pressable>
  );
}

export function GuiltBanner({ title, detail, action, onAction }: { title: string; detail?: string; action: string; onAction: () => void }) {
  const palette = usePalette();
  return (
    <View style={[styles.guilt, { backgroundColor: palette.amberWash }]}>
      <View style={{ flex: 1, gap: 4 }}>
        <AppText size={16} weight="label">
          {title}
        </AppText>
        {detail ? (
          <AppText size={15} color={palette.textSecondary}>
            {detail}
          </AppText>
        ) : null}
      </View>
      <Pressable accessibilityRole="button" onPress={onAction} style={[styles.pill, { borderColor: colors.text, backgroundColor: palette.yellow }]}>
        <AppText size={15} weight="label" color={colors.text}>
          {action}
        </AppText>
      </Pressable>
    </View>
  );
}

export function Hearts({ count }: { count: number }) {
  const palette = usePalette();
  return (
    <View style={{ flexDirection: 'row', gap: 4 }} accessibilityLabel={`${count} of 5 Golden Hearts`}>
      {Array.from({ length: 5 }, (_, index) => (
        <View
          key={index}
          style={{
            width: 14,
            height: 14,
            borderRadius: 7,
            backgroundColor: index < count ? palette.yellow : 'transparent',
            borderWidth: 2,
            borderColor: palette.text,
          }}
        />
      ))}
    </View>
  );
}

export function Field({ value, onChangeText, placeholder }: { value: string; onChangeText: (value: string) => void; placeholder?: string }) {
  const palette = usePalette();
  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={palette.textSecondary}
      style={{
        minHeight: 72,
        borderRadius: radius.card,
        borderWidth: 2.5,
        borderColor: palette.text,
        backgroundColor: palette.surface,
        paddingHorizontal: 20,
        fontFamily: fonts.inter,
        fontSize: 28,
        color: palette.text,
      }}
    />
  );
}

export function CopyRow({ text }: { text: string }) {
  const palette = usePalette();
  const [copied, setCopied] = useState(false);
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        void Clipboard.setStringAsync(text).then(() => {
          setCopied(true);
        });
      }}
      style={[styles.copy, { backgroundColor: palette.background, borderColor: palette.hairline }]}>
      <AppText size={15} weight="label">
        {copied ? strings.copied : `"${text}"`}
      </AppText>
    </Pressable>
  );
}

export function ProgressBar({ progress }: { progress: number }) {
  const palette = usePalette();
  const width = `${Math.max(0, Math.min(1, progress)) * 100}%` as `${number}%`;
  return (
    <View style={{ height: 18, borderRadius: 9, backgroundColor: palette.amberWash, overflow: 'hidden' }}>
      <View style={{ width, height: '100%', backgroundColor: palette.yellow, borderRadius: 9 }} />
    </View>
  );
}

export function SpotDots({ used, total }: { used: number; total: number }) {
  const palette = usePalette();
  const shown = Math.min(total, 8);
  return (
    <View style={{ flexDirection: 'row', gap: 6 }}>
      {Array.from({ length: shown }, (_, index) => (
        <View
          key={index}
          style={{
            width: 14,
            height: 14,
            borderRadius: 7,
            backgroundColor: index < used ? palette.yellow : palette.background,
            borderWidth: 2,
            borderColor: palette.text,
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: space.button,
    borderRadius: radius.button,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  chip: {
    minHeight: 28,
    borderRadius: 14,
    borderWidth: 2,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  choice: {
    minHeight: space.target,
    borderRadius: 22,
    borderWidth: 1.5,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guilt: {
    borderRadius: 20,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  pill: {
    minHeight: space.target,
    minWidth: space.target,
    borderRadius: 22,
    borderWidth: 2,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    minHeight: space.target,
    borderRadius: 16,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 12,
    justifyContent: 'center',
  },
});
