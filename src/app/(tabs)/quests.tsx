import { router } from 'expo-router';
import { View } from 'react-native';

import { Ducky } from '@/components/Ducky';
import { AppText, Button, Card, FeatherChip, GuiltBanner, Screen } from '@/components/ui';
import { strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { sortQuestsByEase } from '@/game/rules';
import { colors } from '@/theme/tokens';

export default function QuestsScreen() {
  const { repo, refresh, snapshot } = useData();
  const profile = snapshot.profile;
  const open = sortQuestsByEase(snapshot.quests.filter((quest) => quest.status === 'open'));
  const [first, ...rest] = open;
  if (profile.restMode) {
    return (
      <Screen tabbed>
        <AppText size={28} weight="title">
          {strings.questsTitle}
        </AppText>
        <Ducky pose="sleepy" size={200} />
        <AppText size={28} weight="title" center>
          {strings.restOn}
        </AppText>
        <AppText center color={colors.textSecondary}>
          {strings.restBody}
        </AppText>
      </Screen>
    );
  }
  if (!first) {
    return (
      <Screen tabbed footer={<Button label={strings.talkTo} onPress={() => router.push('/(tabs)/talk')} />}>
        <AppText size={28} weight="title">
          {strings.questsTitle}
        </AppText>
        <Ducky pose="curious" size={200} />
        <AppText size={30} weight="title" center>
          {strings.noQuests}
        </AppText>
        <AppText center color={colors.textSecondary}>
          {strings.noQuestsBody}
        </AppText>
      </Screen>
    );
  }
  const finish = (id: string) => {
    void repo.completeQuest(id).then((award) => {
      refresh();
      if (award?.leveledUp) {
        router.push(`/level-up?level=${award.level}`);
      }
    });
  };
  return (
    <Screen tabbed>
      <AppText size={28} weight="title">
        {strings.questsTitle}
      </AppText>
      <GuiltBanner title={strings.savedQuest} action={strings.doIt} onAction={() => finish(first.id)} />
      <AppText size={13} weight="label" color={colors.textSecondary}>
        {strings.easiest} · {strings.questCount(open.length)}
      </AppText>
      <Card ink>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <AppText size={13} color={colors.textSecondary}>
            {first.energyMinutes} min
          </AppText>
          <FeatherChip amount={first.feathers} />
        </View>
        <AppText size={28} weight="title">
          {first.title}
        </AppText>
        <AppText color={colors.textSecondary}>{strings.youSaid(first.sourceLine)}</AppText>
        <Button label={strings.iDidIt} onPress={() => finish(first.id)} />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <View style={{ flex: 1 }}>
            <Button label={strings.later} tone="ghost" onPress={() => { void repo.snoozeQuest(first.id).then(() => refresh()); }} />
          </View>
          <View style={{ flex: 1 }}>
            <Button label={strings.notThis} tone="ghost" onPress={() => { void repo.snoozeQuest(first.id).then(() => refresh()); }} />
          </View>
        </View>
      </Card>
      {rest.map((quest) => (
        <Card key={quest.id} ink>
          <AppText weight="label">{quest.title}</AppText>
          <AppText color={colors.textSecondary}>{strings.youSaid(quest.sourceLine)}</AppText>
          <AppText size={13} color={colors.textSecondary}>
            {quest.energyMinutes} min
          </AppText>
        </Card>
      ))}
    </Screen>
  );
}
