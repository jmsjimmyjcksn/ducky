import { router } from 'expo-router';
import { useState } from 'react';

import { Ducky } from '@/components/Ducky';
import { AppText, Button, Card, Screen } from '@/components/ui';
import { lexicon, strings } from '@/content/strings';
import { useData } from '@/data/provider';

export default function SpotsScreen() {
  const { repo, refresh, snapshot } = useData();
  const monthly = snapshot.profile.plan === 'monthly';
  const [note, setNote] = useState<string>(strings.talkingFree);
  const [busy, setBusy] = useState(false);
  return (
    <Screen
      footer={
        <>
          <Button
            label={monthly ? strings.monthlyOn : strings.chooseMonthly}
            onPress={() => {
              if (busy) {
                return;
              }
              setBusy(true);
              void repo
                .subscribeMonthly()
                .then((result) => {
                  refresh();
                  setNote(result.message);
                })
                .finally(() => {
                  setBusy(false);
                });
            }}
          />
          <Button
            label={strings.getPack}
            tone="outline"
            onPress={() => {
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
            }}
          />
          <Button label={strings.notNow} tone="ghost" onPress={() => router.back()} />
        </>
      }>
      <Ducky pose="happy" size={140} />
      <AppText size={36} weight="title">
        {strings.flockFull}
      </AppText>
      <AppText muted>{strings.addSpots}</AppText>
      <Card ink>
        <AppText weight="label">
          {strings.monthly} {lexicon.priceMonthly}
        </AppText>
        <AppText muted>{strings.monthlySub}</AppText>
      </Card>
      <Card ink>
        <AppText weight="label">
          {strings.packTitle} {lexicon.pricePack}
        </AppText>
        <AppText muted>{strings.packSub}</AppText>
      </Card>
      <AppText>{strings.howItWorks}</AppText>
      {repo.storeMode() === 'mock' ? <AppText muted>{strings.storeStandIn}</AppText> : null}
      <AppText muted>{note}</AppText>
      <AppText size={12} muted>
        {lexicon.priceNote}
      </AppText>
    </Screen>
  );
}
