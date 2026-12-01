import { Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fonts } from '@/theme/tokens';

type TitleFill = 'yellow' | 'yellowDeep' | 'beak';

type PlaceholderScreenProps = {
  title: string;
  accent: TitleFill;
  /** Small logo-blue mark. Used on one screen only. */
  blueHighlight?: boolean;
};

export function PlaceholderScreen({ title, accent, blueHighlight = false }: PlaceholderScreenProps) {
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
      <View style={styles.kickerRow}>
        {blueHighlight ? <View style={styles.highlight} /> : null}
        <Text style={styles.kicker}>Placeholder</Text>
      </View>
      <View style={[styles.titleBand, { backgroundColor: colors[accent] }]}>
        <Text style={styles.title}>{title}</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.body}>This screen is a placeholder.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 24,
    gap: 16,
  },
  kickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  highlight: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.blue,
  },
  kicker: {
    color: colors.textSecondary,
    fontFamily: fonts.archivoBold,
    fontSize: 14,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  titleBand: {
    alignSelf: 'flex-start',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  title: {
    color: colors.text,
    fontFamily: fonts.anton,
    fontSize: 56,
    lineHeight: 64,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.yellowDeep,
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  body: {
    color: colors.text,
    fontFamily: fonts.inter,
    fontSize: 17,
    lineHeight: 24,
  },
});
