import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Share, View } from 'react-native';

import { DuckyLook } from '@/components/DuckyLook';
import { AppText, Badge, Button, Card, GuiltBanner, ProgressBar, Screen } from '@/components/ui';
import { lexicon, strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { funConfig } from '@/fun/config';
import { magnetActive, magnetMinutesLeft } from '@/fun/rules';
import { PondScene } from '@/fun/ui';
import { awardFeathers } from '@/game/rules';
import { isPlusPlan } from '@/plus/perks';
import { REWARDS, DEFAULT_LOOK } from '@/rewards/catalog';
import { equippedSummary } from '@/rewards/unlock';
import { usePalette } from '@/theme/palette';

export default function DuckyScreen() {
  const palette = usePalette();
  const { repo, refresh, snapshot, tick } = useData();
  const profile = snapshot.profile;
  const open = snapshot.quests.filter((quest) => quest.status === 'open');
  const progress = awardFeathers(profile.feathers, 0);
  const [now] = useState(() => Date.now());
  const [boostUntil, setBoostUntil] = useState<string | null>(null);
  const [boostKind, setBoostKind] = useState<string | null>(null);
  const [ownedDecor, setOwnedDecor] = useState<string[]>([]);
  const [look, setLook] = useState(DEFAULT_LOOK);
  const [unlocked, setUnlocked] = useState(3);
  const [pending, setPending] = useState(0);
  const [shields, setShields] = useState(0);
  const [shieldNotice, setShieldNotice] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    void repo.getFun().then((fun) => {
      if (live) {
        setBoostUntil(fun.boostUntil);
        setBoostKind(fun.boostKind);
        setOwnedDecor(fun.ownedDecor);
        setLook(fun.equippedLook);
        setUnlocked(fun.unlockedRewards.length);
        setPending(fun.pendingRewards.length);
        setShields(fun.plusShields);
        setShieldNotice(fun.shieldNotice);
      }
    });
    return () => {
      live = false;
    };
  }, [repo, tick]);
  const magnetOn = funConfig.boost === 'magnet' && boostKind === 'magnet' && magnetActive(boostUntil, now);
  const plus = isPlusPlan(profile.plan);
  return (
    <Screen tabbed>
      <View style={{ gap: 8 }}>
        <AppText size={32} weight="display">
          {lexicon.companion}
        </AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Badge label={`${profile.streakCount}-day streak`} tone="tangerine" />
          <Badge label={`${profile.feathers} Feathers`} tone="tangerine" />
          {plus ? <Badge label={strings.plusBoost} tone="yellow" /> : null}
        </View>
      </View>
      <Card>
        <View style={{ alignItems: 'center', gap: 8 }}>
          <DuckyLook look={look} size={168} rounded={false} />
          <AppText size={14} muted center>
            {equippedSummary(look)}
          </AppText>
        </View>
      </Card>
      {shieldNotice ? (
        <GuiltBanner
          title={shieldNotice}
          detail="Your streak stayed warm. A quiet day is okay."
          action="Thanks"
          onAction={() => {
            void repo.clearShieldNotice().then(() => {
              setShieldNotice(null);
              refresh();
            });
          }}
        />
      ) : null}
      <Card>
        <AppText size={18} weight="label">
          {plus ? strings.plusShields(shields) : 'Streak Shields'}
        </AppText>
        <AppText size={14} muted>
          {plus ? 'Plus refills 2 Streak Shields each month. A missed day uses one, gently.' : strings.plusShieldPreview}
        </AppText>
        {!plus ? <Button label="See Plus" tone="outline" onPress={() => router.push('/spots')} /> : null}
      </Card>
      <Pressable accessibilityRole="button" onPress={() => router.push('/closet')}>
        <Card>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View style={{ gap: 4 }}>
              <AppText size={18} weight="label">
                {strings.closet}
              </AppText>
              <AppText size={13} muted>
                {unlocked}/{REWARDS.length} unlocked
              </AppText>
            </View>
            {pending > 0 ? <Badge label="New" tone="yellow" /> : <Badge label={`${unlocked}/${REWARDS.length}`} tone="cream" />}
          </View>
        </Card>
      </Pressable>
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
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <AppText size={26} weight="title">
            {strings.level(progress.level)}
          </AppText>
          <AppText size={18} weight="label">
            {profile.feathers}
          </AppText>
        </View>
        <ProgressBar progress={progress.progress} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <AppText muted>{strings.toNext(progress.remaining, progress.level + 1)}</AppText>
          <AppText size={12} muted>
            {strings.yourStreak}: {profile.streakCount} · {profile.streakFreezes} freezes
          </AppText>
        </View>
        <Button label="Streak glow" tone="ghost" onPress={() => router.push(`/streak-glow?days=${profile.streakCount}`)} />
      </Card>
      <View style={{ flexDirection: 'row', gap: 12 }}>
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
      {pending > 0 ? <Button label="Open new gifts" onPress={() => router.push('/gift')} /> : null}
      <View style={{ height: 0, backgroundColor: palette.background }} />
    </Screen>
  );
}
