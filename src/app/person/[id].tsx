import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Ducky } from '@/components/Ducky';
import { AppText, Button, CopyRow, GuiltBanner, Hearts, Screen } from '@/components/ui';
import { lexicon, strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { contactLabel, knownDays } from '@/game/rules';
import { colors } from '@/theme/tokens';

export default function DossierScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { repo, refresh, snapshot } = useData();
  const [now] = useState(() => Date.now());
  const person = id ? snapshot.people.find((item) => item.id === id) ?? null : null;
  if (!person) {
    return (
      <Screen footer={<Button label={strings.done} onPress={() => router.back()} />}>
        <AppText>{strings.emptyPond}</AppText>
      </Screen>
    );
  }
  const state = contactLabel(person.lastContactAt, now);
  const starters = snapshot.starters.filter((starter) => starter.duckytinId === person.id);
  const days = knownDays(person.createdAt, now);
  return (
    <Screen
      footer={
        <>
          <Button
            label={strings.sayHiTo(person.name)}
            onPress={() => {
              void repo.ping(person.id).then((award) => {
                refresh();
                if (award.leveledUp) {
                  router.push(`/level-up?level=${award.level}`);
                }
              });
            }}
          />
          <Button label={strings.tellAbout(person.name)} tone="outline" onPress={() => router.push('/(tabs)/talk')} />
          {state.drifting ? <Button label={strings.restPause} tone="ghost" onPress={() => router.push('/rest')} /> : null}
        </>
      }>
      <Pressable accessibilityRole="button" onPress={() => router.back()} style={{ minHeight: 44, justifyContent: 'center' }}>
        <AppText weight="label">Back</AppText>
      </Pressable>
      <AppText size={32} weight="title">
        {person.name}
      </AppText>
      <Hearts count={person.hearts} />
      <AppText color={colors.textSecondary}>
        {lexicon.levels[person.hearts - 1]} · {lexicon.affinityName}
      </AppText>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <AppText weight="label">{strings.known} {days}</AppText>
        <AppText weight="label">{state.label}</AppText>
        <AppText weight="label">{person.energy}</AppText>
      </View>
      {state.drifting ? (
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <Ducky pose="sad" size={90} />
          <GuiltBanner
            title={strings.missesYou(person.name)}
            detail={strings.noRushHi}
            action={strings.doIt}
            onAction={() => {
              void repo.ping(person.id).then(() => refresh());
            }}
          />
        </View>
      ) : null}
      <AppText size={13} weight="label" color={colors.textSecondary}>
        {strings.zeroBrain} · {strings.tapToCopy}
      </AppText>
      {starters.map((starter) => (
        <CopyRow key={starter.id} text={starter.text} />
      ))}
      <Button label={lexicon.memories} tone="outline" onPress={() => router.push(`/memories/${person.id}`)} />
    </Screen>
  );
}
