import { useEffect, useState } from 'react';

import { useData } from '@/data/provider';
import { DEFAULT_LOOK, type EquippedLook } from '@/rewards/catalog';

export function useLook(): EquippedLook {
  const { repo, tick } = useData();
  const [look, setLook] = useState<EquippedLook>(DEFAULT_LOOK);
  useEffect(() => {
    let live = true;
    void repo.getFun().then((fun) => {
      if (live) {
        setLook(fun.equippedLook);
      }
    });
    return () => {
      live = false;
    };
  }, [repo, tick]);
  return look;
}
