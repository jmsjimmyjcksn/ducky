import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

import * as Haptics from 'expo-haptics';

export function useReduceMotion(): boolean {
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (mounted) {
          setReduce(enabled);
        }
      })
      .catch(() => {
        if (mounted) {
          setReduce(false);
        }
      });
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  return reduce;
}

export async function hapticSelection(): Promise<void> {
  await Haptics.selectionAsync();
}

export async function hapticImpact(style: Haptics.ImpactFeedbackStyle): Promise<void> {
  await Haptics.impactAsync(style);
}

export async function hapticSuccess(): Promise<void> {
  await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
}
