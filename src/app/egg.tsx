import { ImpactFeedbackStyle } from 'expo-haptics';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Ducky } from '@/components/Ducky';
import { AppText, Button, Screen } from '@/components/ui';
import { strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { hapticImpact } from '@/motion/useMotion';
import { usePalette } from '@/theme/palette';

function Egg() {
  const palette = usePalette();
  return (
    <View style={{ alignItems: 'center', marginTop: 24 }}>
      <View
        style={{
          width: 180,
          height: 230,
          borderRadius: 100,
          backgroundColor: palette.surface,
          borderWidth: 7,
          borderColor: palette.text,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <Ducky pose="curious" size={90} />
      </View>
    </View>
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
