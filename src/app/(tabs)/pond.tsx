import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';

import { DuckyLook } from '@/components/DuckyLook';
import { AppText, Badge, Button, Card, ChoiceChip, FeatherChip, GuiltBanner, Hearts, Screen, SpotDots } from '@/components/ui';
import { groups, lexicon, strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { pondNudge } from '@/debrief/capture';
import { contactLabel, dayKey, spotLimit } from '@/game/rules';
import { DEFAULT_LOOK } from '@/rewards/catalog';
import { usePalette } from '@/theme/palette';

export default function PondScreen() {
  const palette = usePalette();
  const { repo, refresh, snapshot, tick } = useData();
  const profile = snapshot.profile;
  const people = snapshot.people;
  const [filter, setFilter] = useState<(typeof groups)[number]>('All Friends');
  const [now] = useState(() => Date.now());
  const [today] = useState(() => dayKey(new Date()));
  const [look, setLook] = useState(DEFAULT_LOOK);
  useEffect(() => {
    let live = true;
    void repo.getFun().then((fun) => {
      if (live) {
        setLook(fun.equippedLook);
      }
    });
    return () => {
      live = false;
    };
  }, [repo, tick]);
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
    <Screen tabbed>
      <View
        style={{
          borderRadius: 24,
          backgroundColor: palette.cream,
          borderWidth: 1,
          borderColor: palette.border,
          padding: 24,
          alignItems: 'center',
          gap: 8,
        }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Tap Ducky" onPress={() => router.push('/(tabs)/ducky')}>
          <DuckyLook look={look} size={112} />
        </Pressable>
        <AppText size={32} weight="display" center>
          {people.length === 0 ? strings.emptyPond : lexicon.collection}
        </AppText>
        <AppText center muted>
          {people.length === 0 ? strings.emptyPondBody : strings.homeHello}
        </AppText>
        <View style={{ width: '100%' }}>
          <Button label={strings.talkTo} onPress={() => router.push('/(tabs)/talk')} />
        </View>
      </View>
      <View
        style={{
          borderRadius: 24,
          backgroundColor: palette.white,
          borderWidth: 1,
          borderColor: palette.border,
          paddingHorizontal: 16,
          paddingVertical: 10,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
        }}>
        <AppText size={16} weight="label">
          {sparkDone ? strings.done : strings.dailySpark}
        </AppText>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            if (!sparkDone) {
              void repo.completeSpark().then((award) => {
                refresh();
                if (award?.unlocked?.length) {
                  router.push('/gift');
                }
              });
            }
          }}
          style={{ borderRadius: 999, backgroundColor: palette.yellow, paddingHorizontal: 12, paddingVertical: 6 }}>
          <AppText size={12} weight="label" color={palette.text}>
            {sparkDone ? strings.dailySparkDetail : strings.iDidIt}
          </AppText>
        </Pressable>
      </View>
      {people.length > 0 ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {groups.map((group) => (
            <ChoiceChip key={group} label={group} selected={filter === group} onPress={() => setFilter(group)} />
          ))}
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <AppText size={20} weight="title">
          {strings.yourFlock}
        </AppText>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <AppText size={12} muted>
            {strings.spots(people.length, limit)}
          </AppText>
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
        const groupTone = person.groupName === 'Family' ? 'blush' : person.groupName === 'Inner Nest' || person.groupName === 'Partner' ? 'charcoal' : 'cream';
        return (
          <Card key={person.id}>
            <Pressable accessibilityRole="button" onPress={() => router.push(`/person/${person.id}`)}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <View style={{ gap: 6, flex: 1 }}>
                  <AppText size={20} weight="title">
                    {person.name}
                  </AppText>
                  <Hearts count={person.hearts} />
                </View>
                <Badge
                  label={state.drifting ? strings.drifting : person.groupName === 'Friend' ? state.label : person.groupName}
                  tone={state.drifting ? 'tangerine' : groupTone}
                />
              </View>
            </Pressable>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 }}>
              <View style={{ flex: 1 }}>
                <Button
                  label={strings.sayHiTo(person.name.split(' ')[0] ?? person.name)}
                  onPress={() => {
                    void repo.ping(person.id).then((award) => {
                      refresh();
                      if (award.unlocked?.length) {
                        router.push('/gift');
                        return;
                      }
                      if (award.leveledUp) {
                        router.push(`/level-up?level=${award.level}`);
                      }
                    });
                  }}
                />
              </View>
              <FeatherChip amount={lexicon.xpPing} />
            </View>
          </Card>
        );
      })}
      <Button
        label={strings.addPerson}
        tone="inverse"
        onPress={() => {
          void repo.canAddPerson().then((allowed) => {
            router.push(allowed ? '/add' : '/spots');
          });
        }}
      />
    </Screen>
  );
}
