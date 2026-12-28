import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { StickerButton, StickerCard } from '@/components/sticker';
import { AppText } from '@/components/ui';
import { useData } from '@/data/provider';
import { MYSTERY_DUPLICATE_FEATHERS, prizeLabel, type MysteryPrize } from '@/rewards/mystery';
import { usePalette } from '@/theme/palette';

export default function MysteryRevealScreen() {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const { repo, refresh } = useData();
  const [prize, setPrize] = useState<MysteryPrize | null>(null);
  useEffect(() => {
    let live = true;
    void repo.getMystery().then((state) => {
      if (live) {
        setPrize(state.prize);
      }
    });
    return () => {
      live = false;
    };
  }, [repo]);
  const rare = prize?.rarity === 'Rare';
  const waiting = Boolean(prize?.duplicate && prize.rewardId && !prize.choice);
  const choose = (choice: 'stack' | 'feathers') => {
    void repo.resolveMysteryDuplicate(choice).then((next) => {
      setPrize(next);
      refresh();
    });
  };
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: palette.cream,
        paddingTop: insets.top + 24,
        paddingHorizontal: 24,
        paddingBottom: insets.bottom + 16,
      }}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 }}>
        <AppText size={64} center>
          🐤
        </AppText>
        <StickerCard style={{ alignItems: 'center' }}>
          <View
            style={{
              borderRadius: 999,
              borderWidth: 2,
              borderColor: palette.border,
              backgroundColor: palette.yellow,
              paddingHorizontal: 12,
              paddingVertical: 4,
            }}>
            <AppText size={13} weight="label">
              {waiting ? 'ALREADY OWNED' : rare ? 'RARE' : prize?.kind === 'feathers' || prize?.choice === 'feathers' ? 'FEATHERS' : 'ROLL'}
            </AppText>
          </View>
          <AppText size={24} weight="title" center>
            {waiting ? `You already have ${prize?.title}` : prize ? `You won ${prizeLabel(prize)}` : 'The box is open.'}
          </AppText>
          <AppText muted center>
            {waiting
              ? `Keep the extra ${prize?.title}, or take ${MYSTERY_DUPLICATE_FEATHERS} Feathers.`
              : prize?.choice === 'feathers'
                ? 'Those Feathers are saved on this phone.'
                : prize?.rewardId || prize?.decorId
                  ? 'It is yours. Ducky does not put it on until you dress him.'
                  : 'The roll is saved on this phone.'}
          </AppText>
        </StickerCard>
      </View>
      <View style={{ gap: 10 }}>
        {waiting ? (
          <>
            <StickerButton label="Keep the extra" onPress={() => choose('stack')} />
            <StickerButton label={`Take ${MYSTERY_DUPLICATE_FEATHERS} feathers`} tone="secondary" onPress={() => choose('feathers')} />
          </>
        ) : (
          <>
            <StickerButton label="Add to wardrobe" onPress={() => router.replace('/closet')} />
            <StickerButton label="Roll again" tone="secondary" onPress={() => router.replace('/mystery')} />
          </>
        )}
      </View>
    </View>
  );
}
