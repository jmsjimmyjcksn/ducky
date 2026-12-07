import { router } from 'expo-router';
import { useState } from 'react';

import { Ducky } from '@/components/Ducky';
import { AppText, Button, Card, Screen } from '@/components/ui';
import { lexicon, strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { colors } from '@/theme/tokens';

export default function SpotsScreen() {
  const { repo, refresh } = useData();
  const [note, setNote] = useState<string>(strings.talkingFree);
  return (
    <Screen
      footer={
        <>
          <Button
            label={strings.chooseMonthly}
            onPress={() => {
              void repo.subscribeMonthly().then(() => {
                refresh();
                setNote('Monthly spots were added on this phone. No payment was taken.');
              });
            }}
          />
          <Button
            label={strings.getPack}
            tone="outline"
            onPress={() => {
              void repo.purchasePack().then(() => {
                refresh();
                setNote('Five spots were added on this phone. No payment was taken.');
              });
            }}
          />
          <Button label={strings.notNow} tone="ghost" onPress={() => router.back()} />
        </>
      }>
      <Ducky pose="happy" size={140} />
      <AppText size={36} weight="title">
        {strings.flockFull}
      </AppText>
      <AppText color={colors.textSecondary}>{strings.addSpots}</AppText>
      <Card ink>
        <AppText weight="label">
          {strings.monthly} {lexicon.priceMonthly}
        </AppText>
        <AppText color={colors.textSecondary}>{strings.monthlySub}</AppText>
      </Card>
      <Card ink>
        <AppText weight="label">
          {strings.packTitle} {lexicon.pricePack}
        </AppText>
        <AppText color={colors.textSecondary}>{strings.packSub}</AppText>
      </Card>
      <AppText>{strings.howItWorks}</AppText>
      <AppText color={colors.textSecondary}>{note}</AppText>
      <AppText size={12} color={colors.textSecondary}>
        {lexicon.priceNote}
      </AppText>
    </Screen>
  );
}
