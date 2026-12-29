import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DuckyLook } from '@/components/DuckyLook';
import { BackButton, FeatherPill, StickerButton } from '@/components/sticker';
import { AppText } from '@/components/ui';
import { useData } from '@/data/provider';
import { DEFAULT_LOOK, REWARD_CATEGORIES, REWARDS, categorySlot, lookBackgroundColor, unlockLabel, type EquippedLook, type RewardCategory } from '@/rewards/catalog';
import { THUMB_ART } from '@/rewards/closet-art';
import { equippedSummary } from '@/rewards/unlock';
import { usePalette } from '@/theme/palette';
import { stickerShadow } from '@/theme/tokens';

export default function ClosetScreen() {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const { repo, refresh, tick, snapshot } = useData();
  const [category, setCategory] = useState<RewardCategory>('Head');
  const [owned, setOwned] = useState<string[]>([]);
  const [stacks, setStacks] = useState<Record<string, number>>({});
  const [look, setLook] = useState<EquippedLook>(DEFAULT_LOOK);
  const [selected, setSelected] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    void repo.getFun().then((fun) => {
      if (live) {
        setOwned(fun.unlockedRewards);
        setLook(fun.equippedLook);
        void repo.getRewardStacks().then((next) => {
          if (live) {
            setStacks(next);
          }
        });
      }
    });
    return () => {
      live = false;
    };
  }, [repo, tick]);
  const items = REWARDS.filter((item) => item.category === category);
  const slot = categorySlot(category);
  return (
    <View style={{ flex: 1, backgroundColor: lookBackgroundColor(look.background) }}>
      <View
        style={{
          paddingTop: insets.top + 56,
          paddingHorizontal: 24,
          paddingBottom: 8,
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          backgroundColor: palette.background,
          zIndex: 2,
        }}>
        <BackButton onPress={() => router.back()} label="Back to Ducky Companion Home" />
        <FeatherPill amount={snapshot.profile.feathers} />
      </View>
      <ScrollView
        style={{ flex: 1, overflow: 'hidden' }}
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 36, gap: 16, alignItems: 'center' }}>
        <View
          style={{
            width: 220,
            height: 220,
            borderRadius: 110,
            borderWidth: 3,
            borderColor: palette.border,
            backgroundColor: lookBackgroundColor(look.background),
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}>
          <DuckyLook look={look} size={164} />
        </View>
        <AppText size={13} muted center>
          Wearing: {equippedSummary(look)}
        </AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
          {REWARD_CATEGORIES.map((item) => {
            const on = item === category;
            return (
              <Pressable
                key={item}
                accessibilityRole="button"
                onPress={() => setCategory(item)}
                style={{
                  borderRadius: 999,
                  borderWidth: 2.5,
                  borderColor: palette.border,
                  backgroundColor: on ? palette.yellow : palette.creamCard,
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                }}>
                <AppText size={13} weight="label">
                  {item}
                </AppText>
              </Pressable>
            );
          })}
        </View>
        <View style={{ width: '100%', flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="None"
            onPress={() => {
              setSelected(null);
              void repo.unequipSlot(slot).then((next) => {
                setLook(next);
                refresh();
              });
            }}
            style={{
              width: '31%',
              borderRadius: 24,
              borderWidth: 3,
              borderColor: palette.border,
              backgroundColor: palette.creamCard,
              padding: 10,
              alignItems: 'center',
              gap: 4,
              minHeight: 108,
            }}>
            <AppText size={22}>○</AppText>
            <AppText size={13} weight="label" center>
              None
            </AppText>
            <AppText size={12} muted center>
              Take off
            </AppText>
          </Pressable>
          {items.map((item) => {
            const unlocked = owned.includes(item.id);
            const equipped = look[slot] === item.id;
            const preview = selected === item.id;
            return (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                accessibilityState={{ selected: preview || equipped }}
                onPress={() => setSelected(item.id)}
                style={{
                  width: '31%',
                  borderRadius: 24,
                  borderWidth: 3,
                  borderColor: palette.border,
                  backgroundColor: preview || equipped ? palette.yellowSoft : palette.creamCard,
                  padding: 10,
                  alignItems: 'center',
                  gap: 4,
                  minHeight: 108,
                  boxShadow: preview || equipped ? stickerShadow.chip : undefined,
                  opacity: unlocked ? 1 : 0.72,
                }}>
                {unlocked ? (
                  <View
                    style={{
                      position: 'absolute',
                      top: 6,
                      right: 6,
                      width: 20,
                      height: 20,
                      borderRadius: 10,
                      borderWidth: 2,
                      borderColor: palette.border,
                      backgroundColor: palette.yellow,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                    <AppText size={11} weight="label">
                      ✓
                    </AppText>
                  </View>
                ) : null}
                {THUMB_ART[item.id] ? (
                  <Image source={THUMB_ART[item.id]} style={{ width: 52, height: 52 }} resizeMode="contain" />
                ) : null}
                <AppText size={13} weight="label" center>
                  {item.name}
                </AppText>
                <AppText size={12} muted center>
                  {unlocked ? ((stacks[item.id] ?? 1) > 1 ? `Owned ×${stacks[item.id]}` : 'Owned') : unlockLabel(item)}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      <View style={{ paddingHorizontal: 24, paddingTop: 8, paddingBottom: insets.bottom + 16, gap: 8 }}>
        {note ? (
          <AppText size={13} muted center>
            {note}
          </AppText>
        ) : null}
        <StickerButton
          label={selected && !owned.includes(selected) ? `Unlock · ${unlockLabel(REWARDS.find((item) => item.id === selected) ?? REWARDS[0]!)}` : 'Try it on'}
          onPress={() => {
            if (!selected) {
              router.back();
              return;
            }
            if (!owned.includes(selected)) {
              void repo.buyReward(selected).then((result) => {
                refresh();
                if (!result.ok && result.reason === 'plus') {
                  setNote('That piece is part of Plus.');
                  return;
                }
                if (!result.ok && result.reason === 'short') {
                  setNote(`Need ${result.shortfall} more Feathers.`);
                  return;
                }
                if (!result.ok) {
                  setNote('That piece is not in the closet.');
                  return;
                }
                setOwned((current) => (current.includes(selected) ? current : [...current, selected]));
                setNote(null);
              });
              return;
            }
            void repo.equipReward(selected).then((next) => {
              setLook(next);
              refresh();
            });
          }}
        />
      </View>
    </View>
  );
}
