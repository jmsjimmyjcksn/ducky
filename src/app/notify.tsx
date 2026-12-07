import { router } from 'expo-router';
import { View } from 'react-native';

import { Ducky } from '@/components/Ducky';
import { AppText, Button, FeatherChip, Screen } from '@/components/ui';
import { lexicon, strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { dailyNoteForFlock } from '@/notify/flock';
import { applyDailyNote } from '@/notify/schedule';
import { colors } from '@/theme/tokens';

export default function NotifyScreen() {
  const { repo, refresh, snapshot } = useData();
  const person = snapshot.people[0];
  const finish = (enabled: boolean) => {
    void repo.setNotifications(enabled).then(async () => {
      await applyDailyNote(
        dailyNoteForFlock({
          enabled,
          resting: snapshot.profile.restMode,
          people: snapshot.people,
          quests: snapshot.quests,
          now: Date.now(),
          peepBody: strings.peepBody,
        }),
      );
      refresh();
      router.replace('/(tabs)/pond');
    });
  };
  return (
    <Screen
      footer={
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ flex: 1 }}>
            <Button label={strings.peepYes} onPress={() => finish(true)} />
          </View>
          <View style={{ flex: 1 }}>
            <Button label={strings.notNow} tone="outline" onPress={() => finish(false)} />
          </View>
        </View>
      }>
      <Ducky pose="celebrate" size={160} />
      <FeatherChip amount={lexicon.xpQuest} />
      <AppText weight="label">{person ? strings.saidHi(person.name) : strings.done}</AppText>
      <AppText size={28} weight="title">
        {strings.peepTitle}
      </AppText>
      <AppText color={colors.textSecondary}>{strings.peepBody}</AppText>
    </Screen>
  );
}
