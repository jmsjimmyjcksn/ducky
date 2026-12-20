import { ImpactFeedbackStyle } from 'expo-haptics';
import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Pressable, Share, View } from 'react-native';

import { Ducky, type DuckyPose } from '@/components/Ducky';
import { AppText, Button, Card } from '@/components/ui';
import { funConfig } from '@/fun/config';
import { decorUnlocked, POND_DECOR, trySpendFeathers } from '@/fun/rules';
import { playFunSound } from '@/fun/sounds';
import { hapticImpact, useReduceMotion } from '@/motion/useMotion';
import { usePalette } from '@/theme/palette';
import { colors } from '@/theme/tokens';

export function DuckyHop({ nonce, children }: { nonce: number; children: ReactNode }) {
  const reduce = useReduceMotion();
  const [scaleX] = useState(() => new Animated.Value(1));
  const [scaleY] = useState(() => new Animated.Value(1));
  const [lift] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (nonce === 0) {
      return;
    }
    if (reduce) {
      playFunSound('thud');
      return;
    }
    void hapticImpact(ImpactFeedbackStyle.Medium);
    playFunSound('thud');
    Animated.sequence([
      Animated.parallel([
        Animated.timing(scaleY, { toValue: 0.86, duration: 160, useNativeDriver: true }),
        Animated.timing(scaleX, { toValue: 1.08, duration: 160, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(scaleY, { toValue: 1.14, duration: 220, useNativeDriver: true }),
        Animated.timing(scaleX, { toValue: 0.92, duration: 220, useNativeDriver: true }),
        Animated.timing(lift, { toValue: -26, duration: 220, useNativeDriver: true }),
      ]),
      Animated.delay(80),
      Animated.parallel([
        Animated.timing(lift, { toValue: 0, duration: 180, useNativeDriver: true }),
        Animated.timing(scaleY, { toValue: 0.92, duration: 180, useNativeDriver: true }),
        Animated.timing(scaleX, { toValue: 1.08, duration: 180, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.spring(scaleX, { toValue: 1, useNativeDriver: true, speed: 12, bounciness: 6 }),
        Animated.spring(scaleY, { toValue: 1, useNativeDriver: true, speed: 12, bounciness: 6 }),
      ]),
    ]).start(() => {
      void hapticImpact(ImpactFeedbackStyle.Light);
    });
  }, [lift, nonce, reduce, scaleX, scaleY]);
  return <Animated.View style={{ transform: [{ translateY: lift }, { scaleX }, { scaleY }] }}>{children}</Animated.View>;
}

export function IdleLife({ children, still = false }: { children: ReactNode; still?: boolean }) {
  const reduce = useReduceMotion();
  const [breath] = useState(() => new Animated.Value(0));
  const [glance] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduce || still) {
      breath.setValue(0);
      glance.setValue(0);
      return;
    }
    const breathe = Animated.loop(
      Animated.sequence([
        Animated.timing(breath, { toValue: 1, duration: 1500, useNativeDriver: true }),
        Animated.timing(breath, { toValue: 0, duration: 1500, useNativeDriver: true }),
      ]),
    );
    const look = Animated.loop(
      Animated.sequence([
        Animated.delay(4200),
        Animated.timing(glance, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(glance, { toValue: -1, duration: 800, useNativeDriver: true }),
        Animated.timing(glance, { toValue: 0, duration: 600, useNativeDriver: true }),
      ]),
    );
    breathe.start();
    look.start();
    return () => {
      breathe.stop();
      look.stop();
    };
  }, [breath, glance, reduce, still]);
  const scaleY = breath.interpolate({ inputRange: [0, 1], outputRange: [1, 1.02] });
  const rotate = glance.interpolate({ inputRange: [-1, 1], outputRange: ['-3deg', '3deg'] });
  return <Animated.View style={{ transform: [{ scaleY }, { rotate }] }}>{children}</Animated.View>;
}

export function FeatherBurst({ from, amount }: { from: number; amount: number }) {
  const reduce = useReduceMotion();
  const [shown, setShown] = useState(from);
  const [pop] = useState(() => new Animated.Value(reduce ? 1 : 0.6));
  const display = reduce ? from + amount : shown;
  useEffect(() => {
    if (amount <= 0 || reduce) {
      return;
    }
    playFunSound('pluck');
    Animated.spring(pop, { toValue: 1, useNativeDriver: true, speed: 12, bounciness: 8 }).start();
    let step = 0;
    const timer = setInterval(() => {
      step += 1;
      setShown(from + Math.round((amount * step) / 6));
      void hapticImpact(ImpactFeedbackStyle.Light);
      playFunSound('pluck');
      if (step >= 6) {
        clearInterval(timer);
      }
    }, 140);
    return () => clearInterval(timer);
  }, [amount, from, pop, reduce]);
  const palette = usePalette();
  return (
    <View style={{ alignItems: 'center', gap: 8 }}>
      <Animated.View style={{ transform: [{ scale: pop }] }}>
        <AppText size={64} weight="title">
          +{amount}
        </AppText>
      </Animated.View>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {Array.from({ length: 6 }, (_, index) => (
          <View key={index} style={{ width: 14, height: 18, borderRadius: 7, backgroundColor: colors.yellow, borderWidth: 1.5, borderColor: colors.text }} />
        ))}
      </View>
      <View style={{ minWidth: 120, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 6, backgroundColor: palette.cream, borderWidth: 1, borderColor: palette.border }}>
        <AppText weight="label" center>
          {display} Feathers
        </AppText>
      </View>
    </View>
  );
}

export function RewardCards({ lines }: { lines: string[] }) {
  const reduce = useReduceMotion();
  return (
    <View style={{ gap: 8 }}>
      {lines.map((line, index) => (
        <RewardCard key={line} line={line} delay={reduce ? 0 : index * 120} />
      ))}
    </View>
  );
}

function RewardCard({ line, delay }: { line: string; delay: number }) {
  const [rise] = useState(() => new Animated.Value(delay === 0 ? 1 : 0));
  useEffect(() => {
    const timer = setTimeout(() => {
      playFunSound('chime');
      void hapticImpact(ImpactFeedbackStyle.Light);
      Animated.spring(rise, { toValue: 1, useNativeDriver: true, speed: 12, bounciness: 6 }).start();
    }, delay);
    return () => clearTimeout(timer);
  }, [delay, rise]);
  const translateY = rise.interpolate({ inputRange: [0, 1], outputRange: [28, 0] });
  return (
    <Animated.View style={{ opacity: rise, transform: [{ translateY }] }}>
      <Card>
        <AppText weight="label">{line}</AppText>
      </Card>
    </Animated.View>
  );
}

export function EggReveal({ ready, onOpen }: { ready: boolean; onOpen: () => void }) {
  const reduce = useReduceMotion();
  const [taps, setTaps] = useState(0);
  const [wobble] = useState(() => new Animated.Value(0));
  const open = taps >= 3;
  const tap = () => {
    if (open) {
      return;
    }
    const next = taps + 1;
    setTaps(next);
    playFunSound(next === 3 ? 'pop' : 'thud');
    void hapticImpact(next === 3 ? ImpactFeedbackStyle.Medium : ImpactFeedbackStyle.Light);
    if (!reduce) {
      Animated.sequence([
        Animated.timing(wobble, { toValue: 1, duration: 120, useNativeDriver: true }),
        Animated.timing(wobble, { toValue: -1, duration: 180, useNativeDriver: true }),
        Animated.timing(wobble, { toValue: 0, duration: 140, useNativeDriver: true }),
      ]).start();
    }
    if (next === 3) {
      void hapticImpact(ImpactFeedbackStyle.Heavy);
      onOpen();
    }
  };
  const rotate = wobble.interpolate({ inputRange: [-1, 1], outputRange: ['-7deg', '7deg'] });
  return (
    <View style={{ alignItems: 'center', gap: 12 }}>
      <Pressable accessibilityRole="button" accessibilityLabel={open ? 'Gift open' : 'Tap the egg'} onPress={tap}>
        <Animated.View style={{ transform: [{ rotate }] }}>
          <Ducky pose={open ? 'hatching' : 'happy'} size={200} />
        </Animated.View>
      </Pressable>
      <AppText center muted>
        {open ? (ready ? 'A free gift. No catch.' : 'Keep a few memories and this opens for real.') : `Tap ${3 - taps} more`}
      </AppText>
      {open ? <RewardCards lines={ready ? ['+30 Feathers', 'A little surprise'] : ['Not yet', 'Three memories unlock it']} /> : null}
    </View>
  );
}

export function PondScene({
  feathers,
  resting,
  ownedIds,
  onBuy,
}: {
  feathers: number;
  resting: boolean;
  ownedIds: string[];
  onBuy: (id: (typeof POND_DECOR)[number]['id']) => void;
}) {
  const palette = usePalette();
  const owned = funConfig.pondDecor === 'milestones' ? decorUnlocked(feathers).map((item) => item.id) : ownedIds;
  const pose: DuckyPose = resting ? 'sleeping' : 'happy';
  const shown = (id: string) => owned.includes(id);
  return (
    <View style={{ borderRadius: 24, overflow: 'hidden', backgroundColor: palette.white, borderWidth: 1, borderColor: palette.border }}>
      <View style={{ height: 176, backgroundColor: palette.yellow, justifyContent: 'flex-end' }}>
        <View style={{ position: 'absolute', left: 24, top: 28, width: 54, height: 16, borderRadius: 10, backgroundColor: colors.yellow, opacity: shown('lily') ? 1 : 0.25 }} />
        <View style={{ position: 'absolute', right: 36, top: 48, width: 22, height: 22, borderRadius: 11, backgroundColor: colors.beak, opacity: shown('lotus') ? 1 : 0.2 }} />
        <View style={{ position: 'absolute', left: 80, bottom: 36, width: 8, height: 36, borderRadius: 4, backgroundColor: palette.text, opacity: shown('reeds') ? 0.7 : 0.15 }} />
        <View style={{ position: 'absolute', right: 28, bottom: 48, width: 14, height: 18, borderRadius: 4, backgroundColor: colors.yellow, opacity: shown('lantern') ? 1 : 0.2 }} />
        <View style={{ alignItems: 'center', marginBottom: -8 }}>
          <IdleLife still={resting}>
            <Ducky pose={pose} size={120} />
          </IdleLife>
        </View>
      </View>
      <View style={{ padding: 12, gap: 8 }}>
        <AppText weight="label">Ducky pond</AppText>
        <AppText size={13} muted>
          {funConfig.pondDecor === 'milestones'
            ? 'Decorations unlock as lifetime Feathers grow.'
            : 'Decorations spend Feathers you earned.'}
        </AppText>
        {POND_DECOR.map((item) => {
          const has = owned.includes(item.id);
          if (has) {
            return (
              <AppText key={item.id} weight="label">
                {item.name}
              </AppText>
            );
          }
          if (funConfig.pondDecor === 'milestones') {
            return (
              <AppText key={item.id} size={13} muted>
                {item.name} · {item.at} Feathers
              </AppText>
            );
          }
          const spend = trySpendFeathers(feathers, item.at);
          if (!spend.ok) {
            return (
              <View key={item.id} style={{ backgroundColor: palette.canvas, borderRadius: 16, borderWidth: 1, borderColor: palette.border, paddingHorizontal: 12, paddingVertical: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <AppText size={13} weight="label">
                  {item.name}
                </AppText>
                <AppText size={13}>{spend.shortfall} more Feathers</AppText>
              </View>
            );
          }
          return <Button key={item.id} label={`Place ${item.name}`} tone="outline" onPress={() => onBuy(item.id)} />;
        })}
      </View>
    </View>
  );
}

export function UpgradePop({ name, play, earned, at }: { name: string; play: boolean; earned: boolean; at: number }) {
  const reduce = useReduceMotion();
  const [scale] = useState(() => new Animated.Value(reduce ? 1 : 0));
  useEffect(() => {
    if (!play) {
      return;
    }
    playFunSound('pop');
    void hapticImpact(ImpactFeedbackStyle.Medium);
    if (reduce) {
      scale.setValue(1);
      return;
    }
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 12, bounciness: 8 }).start();
  }, [play, reduce, scale]);
  if (!play) {
    return null;
  }
  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Card>
        <AppText weight="label">{earned ? `New: ${name}!` : `${name} unlocks at ${at} Feathers`}</AppText>
      </Card>
    </Animated.View>
  );
}

export function QuestChest({ done, ready, onOpen }: { done: number; ready: boolean; onOpen: () => void }) {
  const palette = usePalette();
  const filled = Math.min(3, Math.max(0, done));
  return (
    <Card>
      <AppText weight="label">Three quests, one gift</AppText>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
        {Array.from({ length: 3 }, (_, index) => (
          <View
            key={index}
            style={{
              width: 28,
              height: 34,
              borderRadius: 14,
              borderWidth: 1,
              borderColor: palette.border,
              backgroundColor: index < filled ? colors.tangerine : palette.canvas,
            }}
          />
        ))}
      </View>
      <AppText size={13} muted>
        {filled} of 3 today. A free gift. No catch.
      </AppText>
      {ready ? <Button label="Open the chest" onPress={onOpen} /> : null}
    </Card>
  );
}

export function StreakGlow({ days }: { days: number }) {
  const mark = days >= 100 ? 100 : days >= 30 ? 30 : days >= 7 ? 7 : 7;
  const earned = days >= mark && (days >= 7);
  const share = () => {
    void Share.share({ message: `Ducky and I have a ${days} day streak on Ducktin.` });
  };
  return (
    <View style={{ alignItems: 'center', gap: 12 }}>
      <DuckyHop nonce={earned ? mark : 0}>
        <Ducky pose={earned ? 'levelup' : 'happy'} size={220} />
      </DuckyHop>
      <AppText size={32} weight="title" center>
        {earned ? `${mark} days` : `Glow at ${mark}`}
      </AppText>
      <AppText center muted>
        {earned ? 'Ducky glows for you. A missed day never takes this away on screen.' : `You are on day ${days}. The glow waits at ${mark}.`}
      </AppText>
      <Button label="Share my streak" tone="outline" onPress={share} />
    </View>
  );
}
