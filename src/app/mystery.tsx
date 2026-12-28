import { router } from 'expo-router';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackButton, FeatherPill, StickerButton } from '@/components/sticker';
import { AppText } from '@/components/ui';
import { useData } from '@/data/provider';
import { MYSTERY_BOX_COST, openMysteryBox } from '@/rewards/mystery';
import { usePalette } from '@/theme/palette';
import { stickerShadow } from '@/theme/tokens';

const INSIDE = [
  { label: 'Outfit', mark: '👕' },
  { label: 'Pond', mark: '◠' },
  { label: 'Feathers', mark: '🪶' },
  { label: 'Rare', mark: '★' },
] as const;

export default function MysteryScreen() {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const { snapshot } = useData();
  const costLabel = MYSTERY_BOX_COST === null ? 'Open — cost not set' : `Open — ${MYSTERY_BOX_COST} feathers`;
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: palette.cream,
        paddingTop: insets.top + 16,
        paddingHorizontal: 24,
        paddingBottom: insets.bottom + 16,
      }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <BackButton onPress={() => router.back()} label="Back to Ducky Companion Home" />
        <FeatherPill amount={snapshot.profile.feathers} />
      </View>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 }}>
        <View
          style={{
            width: 192,
            height: 192,
            borderRadius: 28,
            backgroundColor: palette.yellowSoft,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <AppText size={72} center>
            🎁
          </AppText>
        </View>
        <AppText size={28} weight="title" center>
          Ducky&apos;s Mystery Box
        </AppText>
        <View
          style={{
            borderRadius: 999,
            borderWidth: 2,
            borderColor: palette.border,
            backgroundColor: palette.creamSoft,
            paddingHorizontal: 14,
            paddingVertical: 6,
          }}>
          <AppText size={13} weight="label">
            Opens stay unset
          </AppText>
        </View>
        <View style={{ width: '100%' }}>
          <StickerButton
            label={costLabel}
            disabled
            onPress={() => {
              openMysteryBox(snapshot.profile.feathers);
            }}
          />
        </View>
        <AppText size={13} muted center>
          Cost and odds are not set yet, so this box does not open and does not spend Feathers.
        </AppText>
      </View>
      <View style={{ gap: 8 }}>
        <AppText size={13} muted center>
          What&apos;s inside
        </AppText>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {INSIDE.map((item) => (
            <View
              key={item.label}
              style={{
                flex: 1,
                borderRadius: 20,
                borderWidth: 2.5,
                borderColor: palette.border,
                backgroundColor: item.label === 'Rare' ? palette.yellowSoft : palette.creamCard,
                paddingVertical: 10,
                alignItems: 'center',
                gap: 4,
                boxShadow: stickerShadow.chip,
              }}>
              <AppText size={18} center>
                {item.mark}
              </AppText>
              <AppText size={12} muted center>
                {item.label}
              </AppText>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}
