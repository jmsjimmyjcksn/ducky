import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { DuckyLook } from '@/components/DuckyLook';
import { PondStage } from '@/components/PondStage';
import { StagePill, StickerButton } from '@/components/sticker';
import { OutlinedTitle } from '@/components/OutlinedTitle';
import { AppText } from '@/components/ui';
import { useData } from '@/data/provider';
import { contactLabel } from '@/game/rules';
import { useGrowth } from '@/hooks/useGrowth';
import { useLook } from '@/hooks/useLook';
import { lookBackgroundColor } from '@/rewards/catalog';
import { usePalette } from '@/theme/palette';

export default function DuckyScreen() {
  const look = useLook();
  const palette = usePalette();
  const { snapshot } = useData();
  const [now] = useState(() => Date.now());
  const quiet = snapshot.people.some((person) => contactLabel(person.lastContactAt, now).drifting);
  const stage = useGrowth();
  return (
    <PondStage
      backgroundId={look.background}
      header={
        <View style={{ width: '100%', gap: 8 }}>
          <Pressable accessibilityRole="button" onPress={() => router.push('/settings')} style={{ alignSelf: 'flex-end' }}>
            <AppText size={13} weight="label">
              Settings
            </AppText>
          </Pressable>
          <OutlinedTitle>{quiet ? 'Ducky is waiting, quietly.' : 'Your people are warm. Ducky feels it.'}</OutlinedTitle>
        </View>
      }
      footer={
        <>
          <StickerButton label="Debrief with the mic" onPress={() => router.push('/voice/record')} />
          <StickerButton label="Catch a thought." tone="secondary" onPress={() => router.push('/catch')} />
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
              backgroundColor: lookBackgroundColor(look.background),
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
