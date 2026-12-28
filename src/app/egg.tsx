import { ImpactFeedbackStyle } from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Pressable } from 'react-native';

import { Ducky } from '@/components/Ducky';
import { AppText, Button, Screen } from '@/components/ui';
import { strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { hapticImpact, useReduceMotion } from '@/motion/useMotion';

function Egg() {
  const reduce = useReduceMotion();
  const [wobble] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduce) {
      wobble.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(wobble, { toValue: 1, duration: 900, useNativeDriver: true }),
        Animated.timing(wobble, { toValue: -1, duration: 1800, useNativeDriver: true }),
        Animated.timing(wobble, { toValue: 0, duration: 900, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [reduce, wobble]);
  const rotate = wobble.interpolate({ inputRange: [-1, 1], outputRange: ['-3deg', '3deg'] });
  return (
    <Animated.View style={{ alignItems: 'center', alignSelf: 'center', marginTop: 8, transform: [{ rotate }] }}>
      <Ducky pose="hatching" size={280} />
    </Animated.View>
  );
}

export default function EggScreen() {
  const { repo, refresh } = useData();
  const hatch = () => {
    void hapticImpact(ImpactFeedbackStyle.Light);
    void repo.setStage('hatched').then(() => {
      refresh();
      router.replace('/hatched');
    });
  };
  return (
    <Screen footer={<Button label={strings.eggButton} onPress={hatch} />}>
      <AppText size={48} weight="title" center>
        {strings.eggTitle}
      </AppText>
      <Pressable accessibilityRole="button" onPress={hatch}>
        <Egg />
      </Pressable>
      <AppText center muted>
        {strings.eggBody}
      </AppText>
    </Screen>
  );
}
