import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Image, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EvolveLoop } from '@/components/EvolveLoop';
import { StickerButton } from '@/components/sticker';
import { AppText } from '@/components/ui';
import { duckytinStageFromReachOuts, growthStageName } from '@/companion/growth';
import { useData } from '@/data/provider';
import type { Duckytin } from '@/data/types';
import { reachOutAgeLine } from '@/game/rules';
import { useReduceMotion } from '@/motion/useMotion';
import { usePalette } from '@/theme/palette';
import { stickerShadow } from '@/theme/tokens';

const pondArt = require('@/assets/redesign/backgrounds/spring.webp');

function Walker({
  person,
  index,
  width,
  height,
  now,
}: {
  person: Duckytin;
  index: number;
  width: number;
  height: number;
  now: number;
}) {
  const palette = usePalette();
  const reduce = useReduceMotion();
  const [walkX] = useState(() => new Animated.Value(0));
  const [walkY] = useState(() => new Animated.Value(0));
  const startX = ((index * 37) % 70) / 100;
  const startY = ((index * 53) % 62) / 100;
  const angle = ((index * 41) % 2 === 0 ? 1 : -1) * (0.35 + (index % 3) * 0.2);

  useEffect(() => {
    if (reduce || width <= 0 || height <= 0) {
      walkX.setValue(startX);
      walkY.setValue(startY);
      return;
    }
    const durationX = 4800 + (index % 4) * 700;
    const durationY = 3600 + (index % 5) * 640;
    const loopX = Animated.loop(
      Animated.sequence([
        Animated.timing(walkX, { toValue: 1, duration: durationX, useNativeDriver: true }),
        Animated.timing(walkX, { toValue: 0, duration: durationX, useNativeDriver: true }),
      ]),
    );
    const loopY = Animated.loop(
      Animated.sequence([
        Animated.timing(walkY, { toValue: 1, duration: durationY, useNativeDriver: true }),
        Animated.timing(walkY, { toValue: 0, duration: Math.max(2400, durationY * Math.abs(angle)), useNativeDriver: true }),
      ]),
    );
    loopX.start();
    loopY.start();
    return () => {
      loopX.stop();
      loopY.stop();
    };
  }, [angle, height, index, reduce, startX, startY, walkX, walkY, width]);

  const travelX = Math.max(24, width - 92);
  const travelY = Math.max(24, height - 110);
  const stage = duckytinStageFromReachOuts(person.reachOutCount);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        top: 8,
        left: 8,
        width: 84,
        alignItems: 'center',
        transform: [
          {
            translateX: walkX.interpolate({
              inputRange: [0, 1],
              outputRange: [startX * travelX, (1 - startX) * travelX],
            }),
          },
          {
            translateY: walkY.interpolate({
              inputRange: [0, 1],
              outputRange: [startY * travelY, (1 - startY) * travelY],
            }),
          },
        ],
      }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${person.name}. ${growthStageName(stage)}. ${reachOutAgeLine(person.lastContactAt, now)}`}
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
        <EvolveLoop reachOutCount={person.reachOutCount} size={56} name={person.name} />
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
      <View style={{ flex: 1, paddingTop: insets.top + 56, paddingHorizontal: 16, paddingBottom: 156, gap: 10 }}>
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
