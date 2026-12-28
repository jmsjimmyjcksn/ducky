import { useState } from 'react';
import { Pressable } from 'react-native';

import { DressedDucky } from '@/components/DressedDucky';
import { type DuckyPose } from '@/components/Ducky';
import { DuckyHop, IdleLife } from '@/fun/ui';

/** Tap Ducky for a hop and a quack. Reduce Motion keeps him still. */
export function TapDucky({ pose = 'happy', size = 180 }: { pose?: DuckyPose; size?: number }) {
  const [hop, setHop] = useState(0);
  void pose;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Tap Ducky"
      onPress={() => {
        setHop((value) => value + 1);
      }}
      style={{ alignItems: 'center' }}>
      <DuckyHop nonce={hop}>
        <IdleLife>
          <DressedDucky size={size} />
        </IdleLife>
      </DuckyHop>
    </Pressable>
  );
}
