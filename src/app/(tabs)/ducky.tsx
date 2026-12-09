import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Share, View } from 'react-native';

import { AppText, Button, Card, GuiltBanner, ProgressBar, Screen } from '@/components/ui';
import { lexicon, strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { funConfig } from '@/fun/config';
import { magnetActive, magnetMinutesLeft } from '@/fun/rules';
import { PondScene } from '@/fun/ui';
import { awardFeathers } from '@/game/rules';

export default function DuckyScreen() {
  const { repo, refresh, snapshot, tick } = useData();
  const profile = snapshot.profile;
  const open = snapshot.quests.filter((quest) => quest.status === 'open');
  const progress = awardFeathers(profile.feathers, 0);
  const [now] = useState(() => Date.now());
  const [boostUntil, setBoostUntil] = useState<string | null>(null);
  const [boostKind, setBoostKind] = useState<string | null>(null);
  const [ownedDecor, setOwnedDecor] = useState<string[]>([]);
  useEffect(() => {
    let live = true;
    void repo.getFun().then((fun) => {
      if (live) {
        setBoostUntil(fun.boostUntil);
        setBoostKind(fun.boostKind);
        setOwnedDecor(fun.ownedDecor);
      }
    });
    return () => {
      live = false;
    };
  }, [repo, tick]);
  const magnetOn = funConfig.boost === 'magnet' && boostKind === 'magnet' && magnetActive(boostUntil, now);
  return (
    <Screen tabbed>
      <AppText size={28} weight="title">
        {lexicon.companion}
      </AppText>
      <PondScene
        feathers={profile.feathers}
        resting={profile.restMode}
        ownedIds={ownedDecor}
        onBuy={(id) => {
          void repo.buyDecor(id).then(() => refresh());
        }}
      />
      {magnetOn ? (
        <AppText center muted>
          Double Feathers · {magnetMinutesLeft(boostUntil, now)} min
        </AppText>
      ) : null}
      {open.length > 0 && !profile.restMode ? (
        <GuiltBanner
          title={strings.duckyMisses}
          detail={strings.questsWaiting(open.length)}
          action={strings.doIt}
          onAction={() => router.push('/(tabs)/quests')}
        />
      ) : null}
      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <AppText size={24} weight="title">
            {strings.level(progress.level)}
          </AppText>
          <AppText weight="label">{profile.feathers}</AppText>
        </View>
        <ProgressBar progress={progress.progress} />
        <AppText muted>{strings.toNext(progress.remaining, progress.level + 1)}</AppText>
        <AppText muted>
          {strings.yourStreak}: {profile.streakCount} · {profile.streakFreezes} freezes
        </AppText>
        <Button label="Streak glow" tone="ghost" onPress={() => router.push(`/streak-glow?days=${profile.streakCount}`)} />
      </Card>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Button label={strings.closet} tone="outline" onPress={() => router.push('/closet')} />
        </View>
        <View style={{ flex: 1 }}>
          <Button label={profile.restMode ? strings.wake : strings.restMode} tone="outline" onPress={() => router.push('/rest')} />
        </View>
      </View>
      {funConfig.social === 'share_card' ? (
        <Card>
          <AppText weight="label">Share Ducky</AppText>
          <AppText muted>A note about you and Ducky.</AppText>
          <Button
            label="Share Ducky"
            tone="outline"
            onPress={() => {
              void Share.share({ message: 'I am keeping my people close with Ducky in Ducktin.' });
            }}
          />
        </Card>
      ) : null}
      <Button label={strings.settings} tone="ghost" onPress={() => router.push('/settings')} />
      <Button label={strings.gift} tone="ghost" onPress={() => router.push('/gift')} />
    </Screen>
  );
}
