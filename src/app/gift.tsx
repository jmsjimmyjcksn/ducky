import { router } from 'expo-router';
import { useEffect, useState } from 'react';

import { DuckyLook } from '@/components/DuckyLook';
import { AppText, Badge, Button, Card, Screen } from '@/components/ui';
import { lexicon } from '@/content/strings';
import { useData } from '@/data/provider';
import { EggReveal } from '@/fun/ui';
import { DEFAULT_LOOK, rewardById, unlockLabel, type EquippedLook } from '@/rewards/catalog';

export default function GiftScreen() {
  const { repo, refresh, snapshot, tick } = useData();
  const profile = snapshot.profile;
  const ready = snapshot.memories.length >= 3 && !profile.giftClaimed;
  const [pending, setPending] = useState<string[]>([]);
  const [look, setLook] = useState<EquippedLook>(DEFAULT_LOOK);
  useEffect(() => {
    let live = true;
    void repo.getFun().then((fun) => {
      if (live) {
        setPending(fun.pendingRewards);
        setLook(fun.equippedLook);
      }
    });
    return () => {
      live = false;
    };
  }, [repo, tick]);
  const gifts = pending.map((id) => rewardById(id)).filter((item) => item != null);
  if (gifts.length > 0) {
    const first = gifts[0];
    return (
      <Screen
        footer={
          <>
            <Button
              label="Equip now"
              onPress={() => {
                void (async () => {
                  for (const gift of gifts) {
                    await repo.equipReward(gift.id);
                  }
                  await repo.clearPendingRewards();
                  refresh();
                  router.replace('/closet');
                })();
              }}
            />
            <Button
              label="Keep in Closet"
              tone="outline"
              onPress={() => {
                void repo.clearPendingRewards().then(() => {
                  refresh();
                  router.replace('/closet');
                });
              }}
            />
          </>
        }>
        <AppText size={32} weight="display" center>
          A closet gift!
        </AppText>
        <DuckyLook look={look} size={180} />
        {gifts.map((gift) => (
          <Card key={gift.id}>
            <Badge label={gift.rarity} tone="cream" />
            <AppText size={22} weight="title">
              {gift.glyph} {gift.name}
            </AppText>
            <AppText muted>
              {gift.category} · {unlockLabel(gift.trigger)}
            </AppText>
          </Card>
        ))}
        <AppText center muted>
          {first ? `${first.name} is waiting in your Closet.` : 'A free gift. No catch.'}
        </AppText>
      </Screen>
    );
  }
  return (
    <Screen footer={<Button label={`Thanks, ${lexicon.companion}!`} tone="ghost" onPress={() => router.back()} />}>
      <AppText size={40} weight="display" center>
        Surprise!
      </AppText>
      <EggReveal
        ready={ready}
        onOpen={() => {
          if (ready) {
            void repo.claimGift().then(() => refresh());
          }
        }}
      />
    </Screen>
  );
}
