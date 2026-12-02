import { router } from 'expo-router';
import { View } from 'react-native';

import { Ducky } from '@/components/Ducky';
import { AppText, Button, Card, FeatherChip, Screen } from '@/components/ui';
import { strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { colors } from '@/theme/tokens';

export default function FirstQuestScreen() {
  const { repo, refresh, snapshot } = useData();
  const profile = snapshot.profile;
  const quest = snapshot.quests.find((item) => item.status === 'open');
  const person = quest ? snapshot.people.find((item) => item.id === quest.duckytinId) : null;
  return (
    <Screen
      tabbed={false}
      footer={
        <Button
          label={strings.iDidIt}
          onPress={() => {
            void (quest ? repo.completeQuest(quest.id) : Promise.resolve(null))
              .then(() => repo.setStage('notify'))
              .then(() => {
                refresh();
                router.replace('/notify');
              });
          }}
        />
      }>
      <AppText size={28} weight="title">
        {strings.today}
      </AppText>
      <Card>
        <AppText size={26} weight="title">
          {profile.ringProgress}/5
        </AppText>
        <AppText size={24} weight="title">
          {strings.greatStart}
        </AppText>
        <AppText color={colors.textSecondary}>{strings.hatchCounts}</AppText>
      </Card>
      <Card ink>
        <AppText size={13} weight="label" color={colors.textSecondary}>
          {strings.firstQuestLabel}
        </AppText>
        <AppText size={30} weight="title">
          {quest?.title ?? strings.firstQuestTitle(person?.name ?? (profile.pendingName || 'Sam'))}
        </AppText>
        <AppText color={colors.textSecondary}>{quest?.sourceLine ?? strings.firstQuestDetail}</AppText>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
          <AppText size={13} color={colors.textSecondary}>
            {strings.twoMin}
          </AppText>
          <FeatherChip amount={quest?.feathers ?? 20} />
        </View>
      </Card>
      <Ducky pose="happy" size={180} />
    </Screen>
  );
}
