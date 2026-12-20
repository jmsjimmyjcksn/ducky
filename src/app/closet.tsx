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
  const { repo, refresh, snapshot, tick } = useData();
  const plus = snapshot.profile.plan === 'monthly';
  const [category, setCategory] = useState<RewardCategory>('Hats');
  const [owned, setOwned] = useState<string[]>([]);
  const [look, setLook] = useState<EquippedLook>(DEFAULT_LOOK);
  const [previewId, setPreviewId] = useState<string | null>(null);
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
  const previewItem = previewId ? REWARDS.find((item) => item.id === previewId) : null;
  const previewLook = previewItem
    ? {
        ...look,
        ...(previewItem.category === 'Hats' ? { hat: previewItem.id } : {}),
        ...(previewItem.category === 'Accessories' ? { accessory: previewItem.id } : {}),
        ...(previewItem.category === 'Shoes' ? { shoes: previewItem.id } : {}),
        ...(previewItem.category === 'Wings' ? { wings: previewItem.id } : {}),
        ...(previewItem.category === 'Backgrounds' ? { background: previewItem.id } : {}),
      }
    : look;
  return (
    <Screen footer={<Button label="Wear it" onPress={() => router.back()} />}>
      <AppText size={32} weight="display">
        {strings.closet}
      </AppText>
      <Card>
        <View style={{ alignItems: 'center', gap: 10 }}>
          <DuckyLook look={previewLook} size={200} rounded={false} />
          <AppText size={14} muted center>
            {previewItem ? `Preview · ${previewItem.name}` : equippedSummary(look)}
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
          const plusLocked = Boolean(item.plusOnly) && !unlocked && !plus;
          const slot = categorySlot(item.category);
          const equipped = slot === 'background' ? look.background === item.id : look[slot] === item.id;
          return (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              onPress={() => {
                if (plusLocked) {
                  setPreviewId(item.id);
                  router.push('/spots');
                  return;
                }
                if (!unlocked) {
                  setPreviewId(item.id);
                  return;
                }
                setPreviewId(null);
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
                opacity: unlocked ? 1 : 0.78,
                minHeight: 132,
              }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 6 }}>
                <AppText size={22}>{unlocked ? item.glyph : '🔒'}</AppText>
                {equipped ? (
                  <Badge label="Equipped" tone="yellow" />
                ) : item.plusOnly ? (
                  <Badge label="Plus" tone="tangerine" />
                ) : (
                  <Badge label={item.rarity} tone="cream" />
                )}
              </View>
              <AppText size={16} weight="label">
                {item.name}
              </AppText>
              <AppText size={12} muted>
                {unlocked ? (equipped ? 'Tap to take off' : 'Tap to wear') : plusLocked ? 'Plus exclusive · tap to preview Plus' : unlockLabel(item.trigger)}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}
