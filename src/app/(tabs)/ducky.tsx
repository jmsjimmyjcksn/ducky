import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { DuckyLook } from '@/components/DuckyLook';
import { PondStage } from '@/components/PondStage';
import { StagePill, StickerButton } from '@/components/sticker';
import { AppText } from '@/components/ui';
import { currentGrowthStage } from '@/companion/growth';
import { useData } from '@/data/provider';
import { contactLabel } from '@/game/rules';
import { useLook } from '@/hooks/useLook';
import { usePalette } from '@/theme/palette';

export default function DuckyScreen() {
  const look = useLook();
  const palette = usePalette();
  const { snapshot } = useData();
  const [now] = useState(() => Date.now());
  const quiet = snapshot.people.some((person) => contactLabel(person.lastContactAt, now).drifting);
  const stage = currentGrowthStage();
  return (
    <PondStage
      kind={quiet ? 'lonely' : 'spring'}
      header={
        <View style={{ width: '100%', gap: 8 }}>
          <Pressable accessibilityRole="button" onPress={() => router.push('/settings')} style={{ alignSelf: 'flex-end' }}>
            <AppText size={13} weight="label">
              Settings
            </AppText>
          </Pressable>
          <AppText size={28} weight="title" center>
            {quiet ? 'Ducky is waiting, quietly.' : 'Your people are warm. Ducky feels it.'}
          </AppText>
        </View>
      }
      footer={
        <>
          <StickerButton label="Catch a thought." onPress={() => router.push('/catch')} />
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 16 }}>
            <Pressable accessibilityRole="button" onPress={() => router.push('/closet')}>
              <AppText size={13} weight="label">
                Dress Ducky
              </AppText>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => router.push('/mystery')}>
              <AppText size={13} weight="label">
                Mystery box
              </AppText>
            </Pressable>
          </View>
        </>
      }>
      <Pressable accessibilityRole="button" accessibilityLabel="Interact with Ducky" onPress={() => router.push('/interact')}>
        <View style={{ width: 192, height: 192, alignItems: 'center', justifyContent: 'center' }}>
          <View
            style={{
              position: 'absolute',
              width: 192,
              height: 192,
              borderRadius: 96,
              borderWidth: 3,
              borderColor: palette.border,
            }}
          />
          <View
            style={{
              width: 176,
              height: 176,
              borderRadius: 88,
              borderWidth: 10,
              borderColor: palette.yellow,
              backgroundColor: palette.cream,
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
            }}>
            <DuckyLook look={look} size={140} stage={stage} />
          </View>
        </View>
      </Pressable>
      <StagePill label={`Stage ${stage} • See growth`} onPress={() => router.push('/growth')} />
    </PondStage>
  );
}
