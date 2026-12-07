import { router, useLocalSearchParams } from 'expo-router';

import { AppText, Button, Screen } from '@/components/ui';
import { useData } from '@/data/provider';
import { StreakGlow } from '@/fun/ui';

export default function StreakGlowScreen() {
  const params = useLocalSearchParams<{ days?: string }>();
  const { snapshot } = useData();
  const days = Number(params.days ?? snapshot.profile.streakCount);
  return (
    <Screen footer={<Button label="Back" tone="ghost" onPress={() => router.back()} />}>
      <AppText size={13} weight="label" muted>
        Your streak
      </AppText>
      <StreakGlow days={Number.isFinite(days) ? days : snapshot.profile.streakCount} />
    </Screen>
  );
}
