import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackButton, FeatherPill, StickerButton } from '@/components/sticker';
import { AppText } from '@/components/ui';
import { useData } from '@/data/provider';
import { MYSTERY_BOX_COST } from '@/rewards/mystery';
import { useReduceMotion } from '@/motion/useMotion';
import { usePalette } from '@/theme/palette';
import { stickerShadow } from '@/theme/tokens';

const INSIDE = [
  { label: 'Outfit', mark: '👕' },
  { label: 'Pond', mark: '◠' },
  { label: 'Feathers', mark: '🪶' },
  { label: 'Rare', mark: '★' },
] as const;

export default function MysteryScreen() {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const { repo, refresh, snapshot } = useData();
  const [opens, setOpens] = useState(1);
  const [note, setNote] = useState<string | null>(null);
  const [opening, setOpening] = useState(false);
  const reduce = useReduceMotion();
  const [shake] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (reduce) {
      shake.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(shake, { toValue: 1, duration: 140, useNativeDriver: true }),
        Animated.timing(shake, { toValue: -1, duration: 140, useNativeDriver: true }),
        Animated.timing(shake, { toValue: 0, duration: 140, useNativeDriver: true }),
        Animated.delay(900),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [reduce, shake]);
  useEffect(() => {
    let live = true;
    void repo.getMystery().then((state) => {
      if (live) {
        setOpens(state.opensLeft);
      }
    });
    return () => {
      live = false;
    };
  }, [repo, snapshot.profile.feathers]);

  const open = () => {
    if (opening) {
      return;
    }
    setOpening(true);
    const burst = reduce
      ? Promise.resolve()
      : new Promise<void>((resolve) => {
          Animated.sequence([
            Animated.timing(shake, { toValue: 1, duration: 70, useNativeDriver: true }),
            Animated.timing(shake, { toValue: -1, duration: 70, useNativeDriver: true }),
            Animated.timing(shake, { toValue: 1, duration: 70, useNativeDriver: true }),
            Animated.timing(shake, { toValue: 0, duration: 70, useNativeDriver: true }),
          ]).start(() => resolve());
        });
    void burst.then(() => repo.openMysteryBox()).then((result) => {
      refresh();
      setOpening(false);
      if (!result.ok && result.reason === 'out-of-opens') {
        router.push('/out-of-opens');
        return;
      }
      if (!result.ok) {
        setNote(`Need ${MYSTERY_BOX_COST} Feathers to open.`);
        return;
      }
      router.push('/mystery-reveal');
    });
  };

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: palette.cream,
        paddingTop: insets.top + 16,
        paddingHorizontal: 24,
        paddingBottom: insets.bottom + 16,
      }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <BackButton onPress={() => router.back()} label="Back to Ducky Companion Home" />
        <FeatherPill amount={snapshot.profile.feathers} />
      </View>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 }}>
        <Animated.View
          style={{
            width: 192,
            height: 192,
            borderRadius: 28,
            backgroundColor: palette.yellowSoft,
            alignItems: 'center',
            justifyContent: 'center',
            transform: [
              {
                rotate: shake.interpolate({
                  inputRange: [-1, 1],
                  outputRange: ['-8deg', '8deg'],
                }),
              },
              { scale: opening ? 1.06 : 1 },
            ],
          }}>
          <AppText size={72} center>
            🎁
          </AppText>
        </Animated.View>
        <AppText size={28} weight="title" center>
          Ducky&apos;s Mystery Box
        </AppText>
        <View
          style={{
            borderRadius: 999,
            borderWidth: 2,
            borderColor: palette.border,
            backgroundColor: palette.creamSoft,
            paddingHorizontal: 14,
            paddingVertical: 6,
          }}>
          <AppText size={13} weight="label">
            {opens === 1 ? '1 open left today' : `${opens} opens left today`}
          </AppText>
        </View>
        <View style={{ width: '100%' }}>
          <StickerButton label={opening ? 'Opening…' : `Open — ${MYSTERY_BOX_COST} feathers`} onPress={open} disabled={opening} />
        </View>
        {note ? (
          <AppText size={13} muted center>
            {note}
          </AppText>
        ) : (
          <AppText size={13} muted center>
            {snapshot.profile.plan === 'monthly' ? 'Plus gets 2 opens a day.' : 'One open a day.'} Outfit, pond, feathers, or something rare.
          </AppText>
        )}
      </View>
      <View style={{ gap: 8 }}>
        <AppText size={13} muted center>
          What&apos;s inside
        </AppText>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {INSIDE.map((item) => (
            <View
              key={item.label}
              style={{
                flex: 1,
                borderRadius: 20,
                borderWidth: 2.5,
                borderColor: palette.border,
                backgroundColor: item.label === 'Rare' ? palette.yellowSoft : palette.creamCard,
                paddingVertical: 10,
                alignItems: 'center',
                gap: 4,
                boxShadow: stickerShadow.chip,
              }}>
              <AppText size={18} center>
                {item.mark}
              </AppText>
              <AppText size={12} muted center>
                {item.label}
              </AppText>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}
