import { Redirect } from 'expo-router';

import { useData } from '@/data/provider';
import type { Stage } from '@/data/types';

const stagePath: Record<Exclude<Stage, 'home'>, '/egg' | '/hatched' | '/name' | '/chip' | '/first-quest' | '/catch-onboarding' | '/notify'> = {
  egg: '/egg',
  hatched: '/hatched',
  name: '/name',
  chip: '/name',
  quest: '/catch-onboarding',
  catch: '/catch-onboarding',
  notify: '/notify',
};

export default function Gate() {
  const { snapshot } = useData();
  const profile = snapshot.profile;
  if (profile.onboarded || profile.stage === 'home') {
    return <Redirect href="/(tabs)/today" />;
  }
  return <Redirect href={stagePath[profile.stage]} />;
}
