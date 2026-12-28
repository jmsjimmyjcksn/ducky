import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';

import { DuckyLook } from '@/components/DuckyLook';
import { AppText, Badge, Button, Card, Screen } from '@/components/ui';
import { useData } from '@/data/provider';
import { DEFAULT_LOOK, REWARD_CATEGORIES, REWARDS, categorySlot, type EquippedLook, type RewardCategory } from '@/rewards/catalog';
import { equippedSummary } from '@/rewards/unlock';
import { usePalette } from '@/theme/palette';

export default function ClosetScreen() {
  const palette = usePalette();
  const { repo, refresh, tick } = useData();
  const [category, setCategory] = useState<RewardCategory>('Hats');
  const [owned, setOwned] = useState<string[]>([]);
  const [look, setLook] = useState<EquippedLook>(DEFAULT_LOOK);
  useEffect(() => {
    let live = true;
    void repo.getFun().then((fun) => {
      if (live) {
        setOwned(fun.unlockedRewards);
        setLook(fun.equippedLook);
      }
    });
    return () => {
      live = false;
    };
  }, [repo, tick]);
  const items = REWARDS.filter((item) => item.category === category);
  const slot = categorySlot(category);
  return (
    <Screen footer={<Button label="Done" onPress={() => router.back()} />}>
      <AppText size={32} weight="display">
        Dress Ducky
      </AppText>
      <Card>
        <View style={{ alignItems: 'center', gap: 10 }}>
          <DuckyLook look={look} size={200} />
          <AppText size={14} muted center>
            {equippedSummary(look)}
          </AppText>
        </View>
      </Card>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {REWARD_CATEGORIES.map((item) => {
          const selected = item === category;
          return (
            <Pressable
              key={item}
              accessibilityRole="button"
              onPress={() => setCategory(item)}
              style={{
                borderRadius: 999,
                paddingHorizontal: 14,
                paddingVertical: 8,
                backgroundColor: selected ? palette.yellow : palette.cream,
                borderWidth: 2,
                borderColor: palette.text,
              }}>
              <AppText size={14} weight="label">
                {item}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          void repo.unequipSlot(slot).then((next) => {
            setLook(next);
            refresh();
          });
        }}
        style={{
          borderRadius: 20,
          borderWidth: 2,
          borderColor: palette.text,
          padding: 12,
        }}>
        <AppText weight="label">None</AppText>
        <AppText size={12} muted>
          Take this slot off
        </AppText>
      </Pressable>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {items.map((item) => {
          const unlocked = owned.includes(item.id);
          const equipped = slot === 'background' ? look.background === item.id : look[slot] === item.id;
          return (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              onPress={() => {
                if (!unlocked) {
                  return;
                }
                void repo.equipReward(item.id).then((next) => {
                  setLook(next);
                  refresh();
                });
              }}
              style={{
                width: '47%',
                borderRadius: 20,
                borderWidth: equipped ? 3 : 2,
                borderColor: palette.text,
                backgroundColor: equipped ? palette.yellow : palette.cream,
                padding: 12,
                gap: 6,
                opacity: unlocked ? 1 : 0.7,
                minHeight: 120,
              }}>
              <AppText size={22}>{unlocked ? item.glyph : '·'}</AppText>
              <AppText size={16} weight="label">
                {item.name}
              </AppText>
              {unlocked ? <Badge label={equipped ? 'Worn' : 'Owned'} tone="cream" /> : <AppText size={12} muted>Not owned yet</AppText>}
              <AppText size={12} muted>
                {unlocked ? (equipped ? 'Tap to take off' : 'Tap to wear') : 'Unlock counts stay as they were. New milestones are not set.'}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      <Button label="Mystery box" tone="outline" onPress={() => router.push('/mystery')} />
      <Button label="Postcard album" tone="ghost" onPress={() => router.push('/album')} />
    </Screen>
  );
}
