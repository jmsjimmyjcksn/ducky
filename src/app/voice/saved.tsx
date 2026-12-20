import { router, useLocalSearchParams } from 'expo-router';

import { Ducky } from '@/components/Ducky';
import { AppText, Button, ProgressBar, Screen } from '@/components/ui';
import { lexicon, strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { funConfig } from '@/fun/config';
import { DuckyHop, FeatherBurst, RewardCards } from '@/fun/ui';
import { awardFeathers } from '@/game/rules';
import { plusFeatherAward } from '@/plus/perks';

export default function SavedScreen() {
  const params = useLocalSearchParams<{ feathers?: string; level?: string; hatch?: string }>();
  const { snapshot } = useData();
  const profile = snapshot.profile;
  const person = snapshot.people[0];
  const progress = awardFeathers(Number(params.feathers ?? profile.feathers), 0);
  const debriefAward = plusFeatherAward(lexicon.xpDebrief, profile.plan === 'monthly');
  return (
    <Screen footer={<Button label={strings.done} onPress={() => router.replace('/(tabs)/pond')} />}>
      <DuckyHop nonce={1}>
        <Ducky pose={params.hatch === '1' ? 'hatching' : 'happy'} size={200} />
      </DuckyHop>
      <FeatherBurst from={Math.max(0, Number(params.feathers ?? profile.feathers) - debriefAward)} amount={debriefAward} />
      <AppText weight="label" center>
        {lexicon.currency}
      </AppText>
      <AppText weight="label">{strings.level(progress.level)}</AppText>
      <AppText>
        {profile.feathers} / {progress.nextThreshold}
      </AppText>
      <ProgressBar progress={progress.progress} />
      <RewardCards
        lines={[
          `+${debriefAward} Feathers${profile.plan === 'monthly' ? ' · 2× Plus' : ''}`,
          funConfig.boost === 'magnet' ? 'Feather Magnet for 1 hour' : 'Daily Spark can double the next hour',
          strings.savedTo(person?.name ?? 'them'),
        ]}
      />
      <AppText size={12} center muted>
        {params.level ? '' : ''}
      </AppText>
    </Screen>
  );
}
