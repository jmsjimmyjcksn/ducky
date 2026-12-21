import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { Ducky } from '@/components/Ducky';
import { TapDucky } from '@/components/TapDucky';
import { AppText, Badge, Button, Card, FeatherChip, Screen } from '@/components/ui';
import { strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { chestReady } from '@/fun/rules';
import { DuckyHop } from '@/fun/ui';
import { dayKey, sortQuestsByEase } from '@/game/rules';
import { plusFeatherAward } from '@/plus/perks';
import { questRewardProgress } from '@/rewards/unlock';
import { usePalette } from '@/theme/palette';

export default function QuestsScreen() {
  const palette = usePalette();
  const { repo, refresh, snapshot, tick } = useData();
  const profile = snapshot.profile;
  const open = sortQuestsByEase(snapshot.quests.filter((quest) => quest.status === 'open'));
  const [first, ...rest] = open;
  const [today] = useState(() => dayKey(new Date()));
  const [hop, setHop] = useState(0);
  const [doneToday, setDoneToday] = useState(0);
  const [chestDay, setChestDay] = useState<string | null>(null);
  const [questsCompleted, setQuestsCompleted] = useState(0);
  const [owned, setOwned] = useState<string[]>([]);
  useEffect(() => {
    let live = true;
    void repo.getFun().then((fun) => {
      if (!live) {
        return;
      }
      setDoneToday(fun.questsDay === today ? fun.questsToday : 0);
      setChestDay(fun.chestDay);
      setQuestsCompleted(fun.questsCompleted);
      setOwned(fun.unlockedRewards);
    });
    return () => {
      live = false;
    };
  }, [repo, tick, today]);
  const ready = chestReady(doneToday, chestDay, today);
  const reward = questRewardProgress(questsCompleted, owned, profile.plan === 'monthly');
  const plus = profile.plan === 'monthly';
  const finish = (id: string) => {
    setHop((value) => value + 1);
    void repo.completeQuest(id).then((award) => {
      refresh();
      if (award?.unlocked?.length) {
        router.push('/gift');
        return;
      }
      if (award?.leveledUp) {
        router.push(`/level-up?level=${award.level}`);
      }
    });
  };
  if (profile.restMode) {
    return (
      <Screen tabbed>
        <AppText size={32} weight="display">
          {strings.questsTitle}
        </AppText>
        <TapDucky pose="sleeping" size={200} />
        <AppText size={26} weight="title" center>
          {strings.restOn}
        </AppText>
        <AppText center muted>
          {strings.restBody}
        </AppText>
      </Screen>
    );
  }
  return (
    <Screen tabbed footer={!first ? <Button label={strings.talkTo} onPress={() => router.push('/(tabs)/talk')} /> : undefined}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <AppText size={32} weight="display">
          {strings.questsTitle}
        </AppText>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          {plus ? <Badge label={strings.plusBoost} tone="yellow" /> : null}
          <Badge label={strings.questCount(open.length)} />
        </View>
      </View>
      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <AppText size={18} weight="label">
            Three quests, one gift
          </AppText>
          <Badge label={`${Math.min(3, doneToday)} of 3`} tone="cream" />
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {Array.from({ length: 3 }, (_, index) => (
            <View
              key={index}
              style={{
                flex: 1,
                height: 40,
                borderRadius: 999,
                backgroundColor: index < doneToday ? palette.tangerine : palette.canvas,
                borderWidth: index < doneToday ? 0 : 1,
                borderColor: palette.border,
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              {index < doneToday ? (
                <AppText size={16} weight="label">
                  ✓
                </AppText>
              ) : null}
            </View>
          ))}
        </View>
        <AppText muted>{Math.min(3, doneToday)} of 3 today. A free gift. No catch.</AppText>
        <AppText size={13} muted>
          Closet gift: {reward.done} of {reward.goal} · {reward.label}
        </AppText>
        {ready ? (
          <Button
            label="Open the chest"
            onPress={() => {
              void repo.claimChest().then(() => refresh());
            }}
          />
        ) : null}
      </Card>
      {first ? (
        <>
          <Card accent>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <DuckyHop nonce={hop}>
                <Ducky pose="happy" size={48} />
              </DuckyHop>
              <View style={{ flex: 1, gap: 2 }}>
                <AppText size={16} weight="label">
                  {strings.savedQuest}
                </AppText>
                <AppText size={14}>Ready whenever you are</AppText>
              </View>
              <Button label={strings.doIt} tone="inverse" onPress={() => finish(first.id)} />
            </View>
          </Card>
          <AppText size={12} weight="label" muted>
            {strings.easiest} · {strings.questCount(open.length)}
          </AppText>
          <Card>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Badge label={`${first.energyMinutes} min`} />
              <FeatherChip amount={plusFeatherAward(first.feathers, plus)} />
            </View>
            <AppText size={26} weight="title">
              {first.title}
            </AppText>
            <AppText muted>{strings.youSaid(first.sourceLine)}</AppText>
            {first.dueAt ? (
              <AppText size={12} muted>
                {strings.dueOn(first.dueAt.slice(0, 10))}
              </AppText>
            ) : null}
            <Button label={strings.iDidIt} onPress={() => finish(first.id)} />
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <View style={{ flex: 1 }}>
                <Button
                  label={strings.later}
                  tone="outline"
                  onPress={() => {
                    void repo.snoozeQuest(first.id).then(() => refresh());
                  }}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Button
                  label={strings.notThis}
                  tone="outline"
                  onPress={() => {
                    void repo.snoozeQuest(first.id).then(() => refresh());
                  }}
                />
              </View>
            </View>
          </Card>
          {rest.map((quest) => (
            <Card key={quest.id}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Badge label={`${quest.energyMinutes} min`} />
                <FeatherChip amount={plusFeatherAward(quest.feathers, plus)} />
              </View>
              <AppText size={20} weight="title">
                {quest.title}
              </AppText>
              <AppText muted>{strings.youSaid(quest.sourceLine)}</AppText>
              <Button label={strings.iDidIt} onPress={() => finish(quest.id)} />
            </Card>
          ))}
        </>
      ) : (
        <>
          <TapDucky pose="happy" size={180} />
          <AppText size={26} weight="title" center>
            {strings.noQuests}
          </AppText>
          <AppText center muted>
            {strings.noQuestsBody}
          </AppText>
        </>
      )}
    </Screen>
  );
}
