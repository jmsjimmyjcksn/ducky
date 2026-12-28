import { router } from 'expo-router';
import { View } from 'react-native';

import { Ducky } from '@/components/Ducky';
import { AppText, Button, Screen } from '@/components/ui';
import { strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { dailyNoteForFlock } from '@/notify/flock';
import { applyDailyNote } from '@/notify/schedule';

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
      router.replace('/(tabs)/today');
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
      <View style={{ alignItems: 'center' }}>
        <Ducky pose="happy" size={180} />
      </View>
      <AppText weight="label" center>
        {person ? `${person.name} is saved.` : strings.done}
      </AppText>
      <AppText size={28} weight="title">
        {strings.peepTitle}
      </AppText>
      <AppText muted>{strings.peepBody}</AppText>
      <AppText center muted>
        Tomorrow morning, Ducky will bring you this person.
      </AppText>
    </Screen>
  );
}
