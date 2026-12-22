import { router, useLocalSearchParams } from 'expo-router';

import { Ducky } from '@/components/Ducky';
import { AppText, Button, Card, ProgressBar, Screen } from '@/components/ui';
import { lexicon, loreLabels, strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { funConfig } from '@/fun/config';
import { DuckyHop, FeatherBurst, RewardCards } from '@/fun/ui';
import { awardFeathers } from '@/game/rules';
import { plusFeatherAward } from '@/plus/perks';

export default function SavedScreen() {
  const params = useLocalSearchParams<{ feathers?: string; level?: string; hatch?: string }>();
  const { snapshot } = useData();
  const profile = snapshot.profile;
  const recentMemories = [...snapshot.memories].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4);
  const recentQuests = [...snapshot.quests]
    .filter((quest) => quest.status === 'open')
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 4);
  const person = snapshot.people.find((item) => item.id === recentMemories[0]?.duckytinId) ?? snapshot.people[0];
  const progress = awardFeathers(Number(params.feathers ?? profile.feathers), 0);
  const debriefAward = plusFeatherAward(lexicon.xpDebrief, profile.plan === 'monthly');
  return (
    <Screen
      footer={
        <>
          <Button label={strings.seeQuests} onPress={() => router.replace('/(tabs)/quests')} />
          <Button label={strings.done} tone="outline" onPress={() => router.replace('/(tabs)/pond')} />
        </>
      }>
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
      {recentMemories.length > 0 ? (
        <Card>
          <AppText weight="label">{strings.savedMemories}</AppText>
          {recentMemories.map((memory) => (
            <AppText key={memory.id} muted>
              {loreLabels[memory.kind] ?? memory.kind}: {memory.title}
            </AppText>
          ))}
        </Card>
      ) : null}
      {recentQuests.length > 0 ? (
        <Card>
          <AppText weight="label">{strings.savedQuests}</AppText>
          {recentQuests.map((quest) => (
            <AppText key={quest.id}>{quest.title}</AppText>
          ))}
        </Card>
      ) : null}
    </Screen>
  );
}
