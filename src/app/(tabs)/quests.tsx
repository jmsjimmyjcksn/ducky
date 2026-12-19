import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { Ducky } from '@/components/Ducky';
import { TapDucky } from '@/components/TapDucky';
import { AppText, Button, Card, FeatherChip, GuiltBanner, Screen } from '@/components/ui';
import { strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { chestReady } from '@/fun/rules';
import { DuckyHop, QuestChest } from '@/fun/ui';
import { dayKey, sortQuestsByEase } from '@/game/rules';

export default function QuestsScreen() {
  const { repo, refresh, snapshot, tick } = useData();
  const profile = snapshot.profile;
  const open = sortQuestsByEase(snapshot.quests.filter((quest) => quest.status === 'open'));
  const [first, ...rest] = open;
  const [today] = useState(() => dayKey(new Date()));
  const [hop, setHop] = useState(0);
  const [doneToday, setDoneToday] = useState(0);
  const [chestDay, setChestDay] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    void repo.getFun().then((fun) => {
      if (!live) {
        return;
      }
      setDoneToday(fun.questsDay === today ? fun.questsToday : 0);
      setChestDay(fun.chestDay);
    });
    return () => {
      live = false;
    };
  }, [repo, tick, today]);
  const ready = chestReady(doneToday, chestDay, today);
  if (profile.restMode) {
    return (
      <Screen tabbed>
        <AppText size={28} weight="title">
          {strings.questsTitle}
        </AppText>
        <TapDucky pose="sleeping" size={200} />
        <AppText size={28} weight="title" center>
          {strings.restOn}
        </AppText>
        <AppText center muted>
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
        <TapDucky pose="happy" size={200} />
        <QuestChest
          done={doneToday}
          ready={ready}
          onOpen={() => {
            void repo.claimChest().then(() => refresh());
          }}
        />
        <AppText size={30} weight="title" center>
          {strings.noQuests}
        </AppText>
        <AppText center muted>
          {strings.noQuestsBody}
        </AppText>
      </Screen>
    );
  }
  const finish = (id: string) => {
    setHop((value) => value + 1);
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
      <QuestChest
        done={doneToday}
        ready={ready}
        onOpen={() => {
          void repo.claimChest().then(() => refresh());
        }}
      />
      <DuckyHop nonce={hop}>
        <Ducky pose="happy" size={72} />
      </DuckyHop>
      <GuiltBanner title={strings.savedQuest} action={strings.doIt} onAction={() => finish(first.id)} />
      <AppText size={13} weight="label" muted>
        {strings.easiest} · {strings.questCount(open.length)}
      </AppText>
      <Card ink>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <AppText size={13} muted>
            {first.energyMinutes} min
          </AppText>
          <FeatherChip amount={first.feathers} />
        </View>
        <AppText size={28} weight="title">
          {first.title}
        </AppText>
        <AppText muted>{strings.youSaid(first.sourceLine)}</AppText>
        {first.dueAt ? <AppText size={13} muted>{strings.dueOn(first.dueAt.slice(0, 10))}</AppText> : null}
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
          <AppText muted>{strings.youSaid(quest.sourceLine)}</AppText>
          <AppText size={13} muted>
            {quest.energyMinutes} min
          </AppText>
        </Card>
      ))}
    </Screen>
  );
}
