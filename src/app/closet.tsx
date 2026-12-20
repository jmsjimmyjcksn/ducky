import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';

import { DuckyLook } from '@/components/DuckyLook';
import { AppText, Badge, Button, Card, Screen } from '@/components/ui';
import { strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { DEFAULT_LOOK, REWARD_CATEGORIES, REWARDS, categorySlot, unlockLabel, type EquippedLook, type RewardCategory } from '@/rewards/catalog';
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
  return (
    <Screen footer={<Button label="Wear it" onPress={() => router.back()} />}>
      <AppText size={32} weight="display">
        {strings.closet}
      </AppText>
      <Card>
        <View style={{ alignItems: 'center', gap: 10 }}>
          <DuckyLook look={look} size={200} rounded={false} />
          <AppText size={14} muted center>
            {equippedSummary(look)}
          </AppText>
          <Badge label={`${owned.length}/${REWARDS.length}`} tone="cream" />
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
                backgroundColor: selected ? palette.text : palette.white,
                borderWidth: 1,
                borderColor: selected ? palette.text : palette.border,
              }}>
              <AppText size={14} weight="label" color={selected ? palette.white : palette.text}>
                {item}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {items.map((item) => {
          const unlocked = owned.includes(item.id);
          const slot = categorySlot(item.category);
          const equipped = slot === 'background' ? look.background === item.id : look[slot] === item.id;
          return (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              disabled={!unlocked}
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
                borderWidth: equipped ? 2 : 1,
                borderColor: equipped ? palette.yellow : palette.border,
                backgroundColor: unlocked ? palette.white : palette.canvas,
                padding: 12,
                gap: 6,
                opacity: unlocked ? 1 : 0.72,
                minHeight: 132,
              }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <AppText size={22}>{unlocked ? item.glyph : '🔒'}</AppText>
                {equipped ? <Badge label="Equipped" tone="yellow" /> : <Badge label={item.rarity} tone="cream" />}
              </View>
              <AppText size={16} weight="label">
                {item.name}
              </AppText>
              <AppText size={12} muted>
                {unlocked ? (equipped ? 'Tap to take off' : 'Tap to wear') : unlockLabel(item.trigger)}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}
