import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { DebriefRecorder } from '@/components/DebriefRecorder';
import { Ducky } from '@/components/Ducky';
import { AppText, Button, Screen } from '@/components/ui';
import { strings } from '@/content/strings';
import { useReduceMotion } from '@/motion/useMotion';
import { colors } from '@/theme/tokens';

function clock(total: number): string {
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export default function RecordScreen() {
  const reduce = useReduceMotion();
  const [seconds, setSeconds] = useState(0);
  const [uri, setUri] = useState<string | null>(null);

  useEffect(() => {
    const id = setInterval(() => setSeconds((current) => current + 1), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <Screen
      footer={
        <Button
          label={strings.tapToFinish}
          onPress={() => {
            router.replace({ pathname: '/voice/type', params: { seconds: String(seconds), recorded: uri ? '1' : '0' } });
          }}
        />
      }>
      <DebriefRecorder onUri={setUri} />
      <AppText weight="label" center>
        {strings.listening}
      </AppText>
      <Ducky pose="listening" size={140} />
      <AppText size={60} weight="title" center>
        {clock(seconds)}
      </AppText>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 4, height: 72 }}>
        {Array.from({ length: reduce ? 8 : 18 }, (_, index) => (
          <View
            key={index}
            style={{
              width: 6,
              height: 12 + ((index * 17) % 48),
              borderRadius: 3,
              backgroundColor: index < 8 ? colors.text : colors.yellow,
              borderWidth: index < 8 ? 0 : 1.5,
              borderColor: colors.text,
            }}
          />
        ))}
      </View>
      <AppText center>{strings.noRush}</AppText>
      <AppText center color={colors.textSecondary}>
        {uri ? 'Recording on this phone.' : strings.speechUnavailable}
      </AppText>
    </Screen>
  );
}
