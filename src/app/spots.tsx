import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { DressedDucky } from '@/components/DressedDucky';
import { AppText, Badge, Button, Screen } from '@/components/ui';
import { lexicon, strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { usePalette } from '@/theme/palette';

export default function SpotsScreen() {
  const palette = usePalette();
  const { repo, refresh, snapshot } = useData();
  const monthly = snapshot.profile.plan === 'monthly';
  const [selected, setSelected] = useState<'monthly' | 'pack'>('monthly');
  const [note, setNote] = useState<string>(strings.talkingFree);
  const [busy, setBusy] = useState(false);
  const buyMonthly = () => {
    if (busy) {
      return;
    }
    setBusy(true);
    void repo
      .subscribeMonthly()
      .then((result) => {
        refresh();
        setNote(result.message);
        if (result.ok) {
          router.replace('/subscription');
        }
      })
      .finally(() => {
        setBusy(false);
      });
  };
  const buyPack = () => {
    if (busy) {
      return;
    }
    setBusy(true);
    void repo
      .purchasePack()
      .then((result) => {
        refresh();
        setNote(result.message);
      })
      .finally(() => {
        setBusy(false);
      });
  };
  return (
    <Screen
      footer={
        <>
          <Button label={monthly ? strings.monthlyOn : strings.chooseMonthly} onPress={buyMonthly} />
          <Button label={strings.getPack} tone="outline" onPress={buyPack} />
          <Button
            label={strings.restore}
            tone="ghost"
            onPress={() => {
              void repo.restorePurchases().then((result) => {
                refresh();
                setNote(result.message);
              });
            }}
          />
          <Button label={strings.notNow} tone="ghost" onPress={() => router.back()} />
        </>
      }>
      <View
        style={{
          width: 96,
          height: 96,
          borderRadius: 48,
          overflow: 'hidden',
          borderWidth: 2,
          borderColor: palette.border,
          backgroundColor: palette.white,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <DressedDucky size={88} />
      </View>
      <AppText size={32} weight="display">
        {strings.flockFull}
      </AppText>
      <AppText size={16} muted>
        {strings.addSpots}
      </AppText>
      <Pressable accessibilityRole="button" onPress={() => setSelected('monthly')}>
        <View
          style={{
            borderRadius: 24,
            backgroundColor: selected === 'monthly' ? palette.yellow : palette.white,
            borderWidth: selected === 'monthly' ? 0 : 1,
            borderColor: palette.border,
            padding: 16,
            gap: 6,
          }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <AppText size={18} weight="label">
              {strings.monthly} {lexicon.priceMonthly}
            </AppText>
            <Badge label="Popular" tone="tangerine" />
          </View>
          <AppText size={14}>{strings.plusPerkSpots}</AppText>
          <AppText size={14}>{strings.plusPerkCloset}</AppText>
          <AppText size={14}>{strings.plusPerkFeathers}</AppText>
          <AppText size={14}>{strings.plusPerkShields}</AppText>
          <AppText size={14}>{strings.plusPerkMystery}</AppText>
        </View>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={() => setSelected('pack')}>
        <View
          style={{
            borderRadius: 24,
            backgroundColor: selected === 'pack' ? palette.cream : palette.white,
            borderWidth: 1,
            borderColor: palette.border,
            padding: 16,
            gap: 6,
          }}>
          <AppText size={18} weight="label">
            {strings.packTitle} {lexicon.pricePack}
          </AppText>
          <AppText size={14} muted>
            {strings.packSub}
          </AppText>
        </View>
      </Pressable>
      <AppText size={14} muted>
        {strings.howItWorks}
      </AppText>
      {repo.storeMode() === 'mock' ? (
        <AppText size={14} muted>
          {strings.storeStandIn}
        </AppText>
      ) : null}
      <AppText size={14} muted>
        {note}
      </AppText>
      <AppText size={12} muted>
        {lexicon.priceNote}
      </AppText>
    </Screen>
  );
}
