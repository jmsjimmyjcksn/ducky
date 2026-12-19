import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { TapDucky } from '@/components/TapDucky';
import { AppText, Button, Card, ChoiceChip, FeatherChip, GuiltBanner, Hearts, Screen, SpotDots } from '@/components/ui';
import { groups, lexicon, strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { pondNudge } from '@/debrief/capture';
import { contactLabel, dayKey, spotLimit } from '@/game/rules';
import { usePalette } from '@/theme/palette';

export default function PondScreen() {
  const palette = usePalette();
  const { repo, refresh, snapshot } = useData();
  const profile = snapshot.profile;
  const people = snapshot.people;
  const [filter, setFilter] = useState<(typeof groups)[number]>('All Friends');
  const [now] = useState(() => Date.now());
  const [today] = useState(() => dayKey(new Date()));
  const shown = people.filter((person) => {
    if (filter === 'All Friends') {
      return true;
    }
    if (filter === 'Family') {
      return person.groupName === 'Family';
    }
    if (filter === 'Guild / Work') {
      return person.groupName === 'Work' || person.groupName === 'Guild / Work';
    }
    return person.groupName === 'Partner' || person.groupName === lexicon.groupInner;
  });
  const limit = spotLimit({ plan: profile.plan, packSpots: profile.packSpots, monthlyBonuses: profile.monthlyBonuses });
  const drifting = people.find((person) => contactLabel(person.lastContactAt, now).drifting);
  const nudge = pondNudge({
    resting: profile.restMode,
    askedToday: profile.loreAskDay === today,
    people: people.map((person) => ({
      id: person.id,
      name: person.name,
      lore: snapshot.memories.filter((memory) => memory.duckytinId === person.id),
    })),
  });
  const sparkDone = profile.sparkDay === today;
  return (
    <Screen
      tabbed
      footer={
        <Button
          label={strings.addPerson}
          onPress={() => {
            void repo.canAddPerson().then((allowed) => {
              router.push(allowed ? '/add' : '/spots');
            });
          }}
        />
      }>
      <View style={{ alignItems: 'center', gap: 8 }}>
        <TapDucky pose={profile.restMode ? 'sleeping' : 'happy'} size={148} />
        <AppText size={28} weight="title" center>
          {people.length === 0 ? strings.emptyPond : lexicon.collection}
        </AppText>
        <AppText center muted>
          {people.length === 0 ? strings.emptyPondBody : strings.homeHello}
        </AppText>
      </View>
      <Button label={strings.talkTo} onPress={() => router.push('/(tabs)/talk')} />
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          if (!sparkDone) {
            void repo.completeSpark().then(() => refresh());
          }
        }}
        style={{
          minHeight: 44,
          borderRadius: 22,
          paddingHorizontal: 14,
          backgroundColor: palette.surface,
          borderWidth: 1.5,
          borderColor: palette.hairline,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
        <AppText size={15} weight="label">
          {sparkDone ? strings.done : strings.dailySpark}
        </AppText>
        <AppText size={13} muted>
          {sparkDone ? strings.dailySparkDetail : strings.iDidIt}
        </AppText>
      </Pressable>
      {people.length > 1 ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {groups.map((group) => (
            <ChoiceChip key={group} label={group} selected={filter === group} onPress={() => setFilter(group)} />
          ))}
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <AppText size={13} weight="label" color={palette.textSecondary}>
          {strings.yourFlock}
        </AppText>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <AppText size={13}>{strings.spots(people.length, limit)}</AppText>
          <SpotDots used={people.length} total={limit} />
        </View>
      </View>
      {nudge ? (
        <GuiltBanner
          title={strings.pondAsk(nudge.name.split(' ')[0] ?? nudge.name)}
          detail={nudge.question}
          action={strings.tellDucky}
          onAction={() => {
            void repo.setLoreAskDay(today).then(() => {
              refresh();
              router.push({ pathname: '/followup', params: { personId: nudge.personId, q: JSON.stringify([nudge.question]) } });
            });
          }}
        />
      ) : null}
      {drifting ? (
        <GuiltBanner
          title={strings.missesYou(drifting.name)}
          detail={strings.noRushHi}
          action={strings.doIt}
          onAction={() => router.push(`/person/${drifting.id}`)}
        />
      ) : null}
      {shown.map((person) => {
        const state = contactLabel(person.lastContactAt, now);
        return (
          <Pressable key={person.id} accessibilityRole="button" onPress={() => router.push(`/person/${person.id}`)}>
            <Card ink>
              <AppText size={19} weight="label">
                {person.name}
              </AppText>
              <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 6 }}>
                <Hearts count={person.hearts} />
                <AppText size={13} color={palette.textSecondary}>
                  {state.label}
                </AppText>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
                <Button
                  label={strings.sayHiTo(person.name.split(' ')[0] ?? person.name)}
                  onPress={() => {
                    void repo.ping(person.id).then((award) => {
                      refresh();
                      if (award.leveledUp) {
                        router.push(`/level-up?level=${award.level}`);
                      }
                    });
                  }}
                />
                <FeatherChip amount={lexicon.xpPing} />
              </View>
            </Card>
          </Pressable>
        );
      })}
    </Screen>
  );
}
