import { useState } from 'react';
import { Pressable } from 'react-native';

import { Ducky, type DuckyPose } from '@/components/Ducky';
import { DuckyHop, IdleLife } from '@/fun/ui';

/** Tap Ducky for a hop and a quack. Reduce Motion keeps him still. */
export function TapDucky({ pose = 'happy', size = 180 }: { pose?: DuckyPose; size?: number }) {
  const [hop, setHop] = useState(0);
  const [talking, setTalking] = useState(false);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Tap Ducky"
      onPress={() => {
        setHop((value) => value + 1);
        setTalking(true);
        setTimeout(() => setTalking(false), 700);
      }}
      style={{ alignItems: 'center' }}>
      <DuckyHop nonce={hop}>
        <IdleLife>
          <Ducky pose={talking ? 'quack' : pose} size={size} />
        </IdleLife>
      </DuckyHop>
    </Pressable>
  );
}
