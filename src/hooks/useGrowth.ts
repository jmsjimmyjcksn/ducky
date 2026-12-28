import { useEffect, useState } from 'react';

import { currentGrowthStage, type GrowthStage } from '@/companion/growth';
import { useData } from '@/data/provider';

export function useGrowth(): GrowthStage {
  const { repo, tick } = useData();
  const [stage, setStage] = useState<GrowthStage>(currentGrowthStage());
  useEffect(() => {
    let live = true;
    void repo.getRedesign().then((state) => {
      if (live) {
        setStage(currentGrowthStage(state.growthStage));
      }
    });
    return () => {
      live = false;
    };
  }, [repo, tick]);
  return stage;
}
