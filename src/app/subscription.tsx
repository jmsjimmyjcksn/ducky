import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable } from 'react-native';

import { AppText, Button, Card, Screen, SpotDots } from '@/components/ui';
import { flags, lexicon, strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { spotLimit } from '@/game/rules';
import { colors } from '@/theme/tokens';

export default function SubscriptionScreen() {
  const { repo, refresh, snapshot } = useData();
  const profile = snapshot.profile;
  const used = snapshot.people.length;
  const limit = spotLimit({ plan: profile.plan, packSpots: profile.packSpots, monthlyBonuses: profile.monthlyBonuses });
  const [note, setNote] = useState(strings.restored);
  return (
    <Screen footer={<Button label={strings.seeOptions} onPress={() => router.push('/spots')} />}>
      <Pressable accessibilityRole="button" onPress={() => router.back()} style={{ minHeight: 44, justifyContent: 'center' }}>
        <AppText weight="label">Back</AppText>
      </Pressable>
      <AppText size={32} weight="title">
        {strings.subscriptionSpots}
      </AppText>
      <Card>
        <AppText size={13} weight="label" color={colors.textSecondary}>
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
        <AppText weight="label">{strings.getMore}</AppText>
        <AppText color={colors.textSecondary}>{strings.moreDetail}</AppText>
      </Card>
      <Button
        label={strings.restore}
        tone="outline"
        onPress={() => {
          void repo.restorePurchases().then(() => {
            refresh();
            setNote(strings.restored);
          });
        }}
      />
      {flags.freeTrial ? <Button label={`Start ${lexicon.trialDays}-day free trial`} tone="ghost" onPress={() => router.push('/trial')} /> : null}
      <AppText center color={colors.textSecondary}>
        {note}
      </AppText>
      <AppText size={12} center color={colors.textSecondary}>
        {strings.cancelAnytime}
      </AppText>
    </Screen>
  );
}
