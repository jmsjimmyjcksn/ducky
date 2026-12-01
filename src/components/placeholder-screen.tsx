import { Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fonts, type ColorName } from '@/theme/tokens';

const textColor = '#F4F6FB';

type PlaceholderScreenProps = {
  title: string;
  accent: ColorName;
};

export function PlaceholderScreen({ title, accent }: PlaceholderScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.screen,
        {
          paddingTop: insets.top + 32,
          paddingBottom: insets.bottom + (Platform.OS === 'web' ? 16 : 88),
        },
      ]}>
      <Text style={styles.kicker}>Placeholder</Text>
      <Text style={[styles.title, { color: colors[accent] }]}>{title}</Text>
      <View style={[styles.card, { borderColor: colors[accent] }]}>
        <Text style={styles.body}>This screen is a placeholder.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.base,
    paddingHorizontal: 24,
    gap: 16,
  },
  kicker: {
    color: colors.softAmber,
    fontFamily: fonts.archivoBold,
    fontSize: 14,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  title: {
    fontFamily: fonts.anton,
    fontSize: 56,
    lineHeight: 60,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  body: {
    color: textColor,
    fontFamily: fonts.inter,
    fontSize: 17,
    lineHeight: 24,
  },
});
