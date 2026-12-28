import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Image, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { StickerButton } from '@/components/sticker';
import { AppText } from '@/components/ui';
import { useData } from '@/data/provider';
import type { Duckytin } from '@/data/types';
import { reachOutAgeLine } from '@/game/rules';
import { useReduceMotion } from '@/motion/useMotion';
import { usePalette } from '@/theme/palette';
import { stickerShadow } from '@/theme/tokens';

const pondArt = require('@/assets/redesign/backgrounds/spring.webp');
const duckArt = require('@/assets/redesign/cutout/hatchling.png');

function Walker({
  person,
  index,
  count,
  width,
  height,
  now,
}: {
  person: Duckytin;
  index: number;
  count: number;
  width: number;
  height: number;
  now: number;
}) {
  const palette = usePalette();
  const reduce = useReduceMotion();
  const [walk] = useState(() => new Animated.Value(0));
  const [bob] = useState(() => new Animated.Value(0));
  const lane = count <= 1 ? 0.45 : 0.18 + (index % 4) * 0.16;
  const startLeft = ((index * 47) % 70) / 100;

  useEffect(() => {
    if (reduce || width <= 0) {
      walk.setValue(startLeft);
      return;
    }
    const duration = 5200 + (index % 3) * 900;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(walk, { toValue: 1, duration, useNativeDriver: true }),
        Animated.timing(walk, { toValue: 0, duration, useNativeDriver: true }),
      ]),
    );
    const hop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: 1, duration: 280, useNativeDriver: true }),
        Animated.timing(bob, { toValue: 0, duration: 280, useNativeDriver: true }),
      ]),
    );
    loop.start();
    hop.start();
    return () => {
      loop.stop();
      hop.stop();
    };
  }, [bob, index, reduce, startLeft, walk, width]);

  const travel = Math.max(24, width - 92);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        top: Math.max(8, height * lane),
        left: 8,
        width: 84,
        alignItems: 'center',
        transform: [
          {
            translateX: walk.interpolate({
              inputRange: [0, 1],
              outputRange: [startLeft * travel, (1 - startLeft) * travel],
            }),
          },
          {
            translateY: bob.interpolate({
              inputRange: [0, 1],
              outputRange: [0, -5],
            }),
          },
        ],
      }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${person.name}. ${reachOutAgeLine(person.lastContactAt, now)}`}
        onPress={() => router.push(`/person/${person.id}`)}
        style={{ alignItems: 'center', gap: 2 }}>
        <View
          style={{
            borderRadius: 999,
            borderWidth: 2,
            borderColor: palette.border,
            backgroundColor: palette.creamCard,
            paddingHorizontal: 8,
            paddingVertical: 2,
            maxWidth: 84,
            boxShadow: stickerShadow.chip,
          }}>
          <AppText size={11} weight="label" center>
            {person.name.split(' ')[0]}
          </AppText>
        </View>
        <Image accessibilityLabel={`${person.name} duckytin`} source={duckArt} style={{ width: 56, height: 56, resizeMode: 'contain' }} />
      </Pressable>
    </Animated.View>
  );
}

export default function PondScreen() {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const { repo, snapshot } = useData();
  const [now] = useState(() => Date.now());
  const [size, setSize] = useState({ width: 0, height: 0 });
  return (
    <View style={{ flex: 1, backgroundColor: palette.cream }}>
      <Image
        accessibilityIgnoresInvertColors
        source={pondArt}
        resizeMode="cover"
        style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, width: '100%', height: '100%' }}
      />
      <View style={{ flex: 1, paddingTop: insets.top + 12, paddingHorizontal: 16, paddingBottom: 156, gap: 10 }}>
        <View
          style={{
            alignSelf: 'center',
            borderRadius: 999,
            borderWidth: 3,
            borderColor: palette.border,
            backgroundColor: palette.creamCard,
            paddingHorizontal: 16,
            paddingVertical: 6,
            boxShadow: stickerShadow.chip,
          }}>
          <AppText size={20} weight="title" center>
            Your pond
          </AppText>
        </View>
        <View
          style={{ flex: 1 }}
          onLayout={(event) => {
            const { width, height } = event.nativeEvent.layout;
            setSize({ width, height });
          }}>
          {snapshot.people.length === 0 ? (
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
              <AppText center>No duckytins are in the pond yet.</AppText>
            </View>
          ) : (
            snapshot.people.map((person, index) => (
              <Walker
                key={person.id}
                person={person}
                index={index}
                count={snapshot.people.length}
                width={size.width}
                height={size.height}
                now={now}
              />
            ))
          )}
        </View>
        <StickerButton label="Reach-out chart" tone="secondary" onPress={() => router.push('/reach-outs')} />
        <StickerButton
          label="Add a person"
          onPress={() => {
            void repo.canAddPerson().then((allowed) => router.push(allowed ? '/add' : '/spots'));
          }}
        />
      </View>
    </View>
  );
}
