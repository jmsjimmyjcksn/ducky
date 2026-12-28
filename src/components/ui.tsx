import * as Clipboard from 'expo-clipboard';
import { type ReactNode, useState } from 'react';
import { Keyboard, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { KEYBOARD_DONE_ID } from '@/components/keyboard';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { strings } from '@/content/strings';
import { hapticImpact, hapticSelection } from '@/motion/useMotion';
import { usePalette } from '@/theme/palette';
import { colors, fonts, radius, space, stickerShadow } from '@/theme/tokens';
import { ImpactFeedbackStyle } from 'expo-haptics';

export function AppText({
  children,
  size = 16,
  weight = 'body',
  color,
  center,
  muted = false,
}: {
  children: ReactNode;
  size?: number;
  weight?: 'body' | 'title' | 'label' | 'mono' | 'display';
  color?: string;
  center?: boolean;
  muted?: boolean;
}) {
  const palette = usePalette();
  const family =
    weight === 'display' || weight === 'title'
      ? size >= 28
        ? fonts.rubikExtra
        : fonts.rubik
      : weight === 'label'
        ? fonts.jakartaBold
        : weight === 'mono'
          ? fonts.mono
          : fonts.jakarta;
  return (
    <Text
      style={{
        color: color ?? (muted ? palette.textSecondary : palette.text),
        fontFamily: family,
        fontSize: size,
        lineHeight: weight === 'title' || weight === 'display' ? size * 1.12 : size * 1.35,
        textAlign: center ? 'center' : 'left',
        letterSpacing: weight === 'title' || weight === 'display' ? -0.3 : 0,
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
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        onScrollBeginDrag={() => Keyboard.dismiss()}
        contentContainerStyle={{
          paddingHorizontal: space.screen,
          paddingTop: insets.top + 56,
          paddingBottom: (footer ? 16 : insets.bottom + 24) + (tabbed ? 88 : 0),
          gap: 16,
        }}>
        {children}
      </ScrollView>
      {footer ? (
        <View
          style={{
            paddingHorizontal: space.screen,
            paddingTop: 10,
            paddingBottom: tabbed ? 8 : insets.bottom + 12,
            gap: 8,
            backgroundColor: palette.cream,
            borderTopWidth: 0,
          }}>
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
  tone?: 'primary' | 'outline' | 'ghost' | 'inverse';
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
        {
          borderWidth: tone === 'ghost' ? 0 : 3,
          borderColor: palette.border,
          transform: [{ translateY: pressed && tone !== 'ghost' ? 3 : 0 }],
          boxShadow: tone === 'ghost' ? undefined : pressed ? '0 1px 0 #261710' : stickerShadow.button,
        },
        tone === 'primary' && {
          backgroundColor: palette.yellow,
        },
        tone === 'inverse' && {
          backgroundColor: palette.text,
        },
        tone === 'outline' && {
          backgroundColor: palette.creamCard,
        },
        tone === 'ghost' && {
          backgroundColor: 'transparent',
          minHeight: space.target,
        },
      ]}>
      <AppText
        size={17}
        weight="label"
        center
        color={tone === 'inverse' ? palette.cream : tone === 'ghost' ? palette.textSecondary : colors.text}>
        {label}
      </AppText>
    </Pressable>
  );
}

export function Card({
  children,
  ink = false,
  accent = false,
}: {
  children: ReactNode;
  ink?: boolean;
  accent?: boolean;
}) {
  const palette = usePalette();
  void ink;
  return (
    <View
      style={{
        backgroundColor: accent ? palette.yellow : palette.creamCard,
        borderRadius: radius.card,
        borderWidth: 3,
        borderColor: palette.border,
        padding: 16,
        gap: 8,
        boxShadow: stickerShadow.card,
      }}>
      {children}
    </View>
  );
}

export function FeatherChip({ amount }: { amount: number }) {
  const palette = usePalette();
  return (
    <View style={[styles.chip, { backgroundColor: palette.cream, borderColor: palette.border }]}>
      <AppText size={12} weight="mono" color={colors.text}>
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
          backgroundColor: selected ? palette.text : palette.white,
          borderColor: selected ? palette.text : palette.border,
        },
      ]}>
      <AppText size={14} weight="label" color={selected ? palette.white : palette.text}>
        {label}
      </AppText>
    </Pressable>
  );
}

export function GuiltBanner({ title, detail, action, onAction }: { title: string; detail?: string; action: string; onAction: () => void }) {
  const palette = usePalette();
  return (
    <View style={[styles.guilt, { backgroundColor: palette.yellow }]}>
      <View style={{ flex: 1, gap: 4 }}>
        <AppText size={16} weight="label" color={colors.text}>
          {title}
        </AppText>
        {detail ? (
          <AppText size={14} color={colors.text}>
            {detail}
          </AppText>
        ) : null}
      </View>
      <Pressable accessibilityRole="button" onPress={onAction} style={[styles.pill, { backgroundColor: palette.text }]}>
        <AppText size={14} weight="label" color={palette.white}>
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
            backgroundColor: index < count ? palette.blush : palette.canvas,
            borderWidth: 1,
            borderColor: palette.border,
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
      inputAccessoryViewID={Platform.OS === 'ios' ? KEYBOARD_DONE_ID : undefined}
      returnKeyType="done"
      blurOnSubmit
      onSubmitEditing={() => Keyboard.dismiss()}
      style={{
        minHeight: 52,
        borderRadius: radius.lg,
        borderWidth: 2.5,
        borderColor: palette.border,
        backgroundColor: palette.creamSoft,
        paddingHorizontal: 16,
        fontFamily: fonts.jakarta,
        fontSize: 16,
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
      style={[styles.copy, { backgroundColor: palette.white, borderColor: palette.border }]}>
      <AppText size={14} weight="label">
        {copied ? strings.copied : `"${text}"`}
      </AppText>
    </Pressable>
  );
}

export function ProgressBar({ progress }: { progress: number }) {
  const palette = usePalette();
  const width = `${Math.max(0, Math.min(1, progress)) * 100}%` as `${number}%`;
  return (
    <View style={{ height: 16, borderRadius: 8, backgroundColor: palette.canvas, borderWidth: 1, borderColor: palette.border, overflow: 'hidden' }}>
      <View style={{ width, height: '100%', backgroundColor: palette.yellow, borderRadius: 8 }} />
    </View>
  );
}

export function SpotDots({ used, total }: { used: number; total: number }) {
  const palette = usePalette();
  const shown = Math.min(total, 8);
  return (
    <View style={{ flexDirection: 'row', gap: 4 }}>
      {Array.from({ length: shown }, (_, index) => (
        <View
          key={index}
          style={{
            width: 14,
            height: 14,
            borderRadius: 7,
            backgroundColor: index < used ? palette.yellow : palette.white,
            borderWidth: 1,
            borderColor: palette.border,
          }}
        />
      ))}
    </View>
  );
}

export function Badge({
  label,
  tone = 'charcoal',
}: {
  label: string;
  tone?: 'charcoal' | 'cream' | 'blush' | 'tangerine' | 'yellow';
}) {
  const palette = usePalette();
  const background =
    tone === 'cream' ? palette.cream : tone === 'blush' ? palette.blushSoft : tone === 'tangerine' ? palette.tangerine : tone === 'yellow' ? palette.yellow : palette.text;
  const color = tone === 'charcoal' ? palette.white : colors.text;
  return (
    <View style={[styles.chip, { backgroundColor: background, borderColor: tone === 'cream' ? palette.border : background }]}>
      <AppText size={12} weight="label" color={color}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: space.button,
    borderRadius: radius.button,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  chip: {
    minHeight: 24,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  choice: {
    minHeight: 36,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guilt: {
    borderRadius: 24,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  pill: {
    minHeight: 36,
    minWidth: space.target,
    borderRadius: 999,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    minHeight: space.target,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    justifyContent: 'center',
  },
});
