import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable } from 'react-native';

import { DuckyLook } from '@/components/DuckyLook';
import { PondStage } from '@/components/PondStage';
import { AppText, Button } from '@/components/ui';
import { useLook } from '@/hooks/useLook';

export default function InteractScreen() {
  const look = useLook();
  const [line, setLine] = useState('Tap Ducky.');
  return (
    <PondStage
      header={<AppText size={28} weight="title">Ducky</AppText>}
      footer={
        <>
          <Button label="Pat" onPress={() => setLine('Ducky leans in.')} />
          <Button label="Snack" tone="outline" onPress={() => setLine('Ducky nibbles, happy.')} />
          <Button label="Play" tone="outline" onPress={() => setLine('Ducky hops.')} />
          <Button label="Back" tone="ghost" onPress={() => router.back()} />
        </>
      }>
      <Pressable accessibilityRole="button" onPress={() => setLine('Ducky bounces. Hearts.')}>
        <DuckyLook look={look} size={200} />
      </Pressable>
      <AppText center>{line}</AppText>
    </PondStage>
  );
}
