import { router, useLocalSearchParams } from 'expo-router';

import { Ducky } from '@/components/Ducky';
import { AppText, Button, ProgressBar, Screen } from '@/components/ui';
import { strings } from '@/content/strings';
import { colors } from '@/theme/tokens';

export default function LevelUpScreen() {
  const params = useLocalSearchParams<{ level?: string }>();
  const level = Number(params.level ?? '1');
  const threshold = (100 * level * (level - 1)) / 2;
  return (
    <Screen footer={<Button label={strings.yay} onPress={() => router.back()} />}>
      <Ducky pose="celebrate" size={260} />
      <AppText size={13} weight="label" color={colors.textSecondary} center>
        {strings.newLevel}
      </AppText>
      <AppText size={60} weight="title" center>
        {strings.level(level)}!
      </AppText>
      <AppText center>{strings.hitFeathers(threshold)}</AppText>
      <ProgressBar progress={1} />
      {level >= 4 ? (
        <AppText center color={colors.textSecondary}>
          {strings.partyHat}
        </AppText>
      ) : null}
    </Screen>
  );
}
