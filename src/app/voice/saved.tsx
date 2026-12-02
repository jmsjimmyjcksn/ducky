import { router, useLocalSearchParams } from 'expo-router';

import { Ducky } from '@/components/Ducky';
import { AppText, Button, ProgressBar, Screen } from '@/components/ui';
import { lexicon, strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { awardFeathers } from '@/game/rules';
import { colors } from '@/theme/tokens';

export default function SavedScreen() {
  const params = useLocalSearchParams<{ feathers?: string; level?: string }>();
  const { snapshot } = useData();
  const profile = snapshot.profile;
  const person = snapshot.people[0];
  const progress = awardFeathers(Number(params.feathers ?? profile.feathers), 0);
  return (
    <Screen footer={<Button label={strings.done} onPress={() => router.replace('/(tabs)/pond')} />}>
      <Ducky pose="celebrate" size={240} />
      <AppText size={72} weight="title" center>
        +{lexicon.xpDebrief}
      </AppText>
      <AppText weight="label" center>
        {lexicon.currency}
      </AppText>
      <AppText weight="label">{strings.level(progress.level)}</AppText>
      <AppText>
        {profile.feathers} / {progress.nextThreshold}
      </AppText>
      <ProgressBar progress={progress.progress} />
      <AppText center color={colors.textSecondary}>
        {strings.savedTo(person?.name ?? 'them')}
      </AppText>
      <AppText size={12} center color={colors.textSecondary}>
        {params.level ? '' : ''}
      </AppText>
    </Screen>
  );
}
