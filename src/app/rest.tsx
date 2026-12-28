import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { DressedDucky } from '@/components/DressedDucky';
import { AppText, Button, ChoiceChip, Screen } from '@/components/ui';
import { strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { dailyNoteForFlock } from '@/notify/flock';
import { applyDailyNote } from '@/notify/schedule';

const lengths = [strings.oneWeek, strings.twoWeeks, strings.untilBack] as const;

export default function RestScreen() {
  const { repo, refresh, snapshot } = useData();
  const profile = snapshot.profile;
  const [length, setLength] = useState<(typeof lengths)[number]>(strings.untilBack);
  return (
    <Screen
      footer={
        <Button
          label={profile.restMode ? strings.wake : strings.restMode}
          onPress={() => {
            const resting = !profile.restMode;
            void repo.setRest(resting).then(async () => {
              await applyDailyNote(
                dailyNoteForFlock({
                  enabled: profile.notifications,
                  resting,
                  people: snapshot.people,
                  quests: snapshot.quests,
                  now: Date.now(),
                  peepBody: strings.peepBody,
                }),
              );
              refresh();
              router.back();
            });
          }}
        />
      }>
      <DressedDucky size={220} />
      <AppText size={34} weight="title" center>
        {profile.restMode ? strings.restOn : strings.restMode}
      </AppText>
      <AppText center muted>
        {strings.restBody}
      </AppText>
      <AppText center>
        {profile.streakCount} {strings.daysHi}
      </AppText>
      <AppText weight="label" center>
        {strings.restFor}
      </AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
        {lengths.map((item) => (
          <ChoiceChip key={item} label={item} selected={length === item} onPress={() => setLength(item)} />
        ))}
      </View>
      <AppText center muted>
        {strings.feathersSafe}
      </AppText>
    </Screen>
  );
}
