import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable } from 'react-native';

import { AppText, Button, Card, Screen, SpotDots } from '@/components/ui';
import { flags, lexicon, strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { spotLimit } from '@/game/rules';

export default function SubscriptionScreen() {
  const { repo, refresh, snapshot } = useData();
  const profile = snapshot.profile;
  const used = snapshot.people.length;
  const limit = spotLimit({ plan: profile.plan, packSpots: profile.packSpots, monthlyBonuses: profile.monthlyBonuses });
  const [note, setNote] = useState('');
  return (
    <Screen footer={<Button label={strings.seeOptions} onPress={() => router.push('/spots')} />}>
      <Pressable accessibilityRole="button" onPress={() => router.back()} style={{ minHeight: 44, justifyContent: 'center' }}>
        <AppText weight="label">Back</AppText>
      </Pressable>
      <AppText size={32} weight="title">
        {strings.subscriptionSpots}
      </AppText>
      <Card>
        <AppText size={13} weight="label" muted>
          {strings.yourPlan}
        </AppText>
        <AppText size={28} weight="title">
          {profile.plan === 'monthly' ? strings.monthly : strings.freePlan}
        </AppText>
        <AppText>
          {used} of {limit} {strings.spotsUsed}
        </AppText>
        <SpotDots used={used} total={Math.min(limit, 8)} />
      </Card>
      <Card ink>
        <AppText weight="label">{profile.plan === 'monthly' ? strings.plusBenefitsOn : strings.getMore}</AppText>
        <AppText muted>{profile.plan === 'monthly' ? 'These stay on while Monthly is active.' : strings.moreDetail}</AppText>
        <AppText size={14}>{strings.plusPerkSpots}</AppText>
        <AppText size={14}>{strings.plusPerkCloset}</AppText>
        <AppText size={14}>{strings.plusPerkFeathers}</AppText>
        <AppText size={14}>{strings.plusPerkShields}</AppText>
        <AppText size={14}>{strings.plusPerkMystery}</AppText>
      </Card>
      <Button
        label={strings.restore}
        tone="outline"
        onPress={() => {
          void repo.restorePurchases().then((result) => {
            refresh();
            setNote(result.message);
          });
        }}
      />
      {flags.freeTrial ? <Button label={`Start ${lexicon.trialDays}-day free trial`} tone="ghost" onPress={() => router.push('/trial')} /> : null}
      {repo.storeMode() === 'mock' ? (
        <AppText center muted>
          {strings.storeStandIn}
        </AppText>
      ) : null}
      {note ? (
        <AppText center muted>
          {note}
        </AppText>
      ) : null}
      <AppText size={12} center muted>
        {strings.cancelAnytime}
      </AppText>
    </Screen>
  );
}
