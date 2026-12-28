import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackButton, FeatherPill, StickerButton } from '@/components/sticker';
import { AppText } from '@/components/ui';
import { useData } from '@/data/provider';
import { MYSTERY_BOX_COST } from '@/rewards/mystery';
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
  const { repo, refresh, snapshot } = useData();
  const [opens, setOpens] = useState(1);
  const [note, setNote] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    void repo.getMystery().then((state) => {
      if (live) {
        setOpens(state.opensLeft);
      }
    });
    return () => {
      live = false;
    };
  }, [repo, snapshot.profile.feathers]);

  const open = () => {
    void repo.openMysteryBox().then((result) => {
      refresh();
      if (!result.ok && result.reason === 'out-of-opens') {
        router.push('/out-of-opens');
        return;
      }
      if (!result.ok) {
        setNote(`Need ${MYSTERY_BOX_COST} Feathers to open.`);
        return;
      }
      router.push('/mystery-reveal');
    });
  };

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
            {opens === 1 ? '1 open left today' : `${opens} opens left today`}
          </AppText>
        </View>
        <View style={{ width: '100%' }}>
          <StickerButton label={`Open — ${MYSTERY_BOX_COST} feathers`} onPress={open} />
        </View>
        {note ? (
          <AppText size={13} muted center>
            {note}
          </AppText>
        ) : (
          <AppText size={13} muted center>
            One open a day. Outfit, pond, feathers, or something rare.
          </AppText>
        )}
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
