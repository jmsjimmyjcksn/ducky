import { useVideoPlayer, VideoView } from 'expo-video';
import { Image, View } from 'react-native';

import { duckytinStageFromReachOuts, type GrowthStage } from '@/companion/growth';

const stills: Record<GrowthStage, number> = {
  1: require('@/assets/redesign/cutout/hatchling.png'),
  2: require('@/assets/redesign/cutout/baby.png'),
  3: require('@/assets/redesign/cutout/young.png'),
  4: require('@/assets/redesign/cutout/teen.png'),
  5: require('@/assets/redesign/cutout/adult.png'),
};

const loops: Partial<Record<GrowthStage, number>> = {
  2: require('@/assets/redesign/evolve/stage-2.mp4'),
  3: require('@/assets/redesign/evolve/stage-3.mp4'),
  4: require('@/assets/redesign/evolve/stage-4.mp4'),
  5: require('@/assets/redesign/evolve/stage-5.mp4'),
};

export function duckytinArt(reachOutCount: number | null | undefined): number {
  return stills[duckytinStageFromReachOuts(reachOutCount)];
}

export function EvolveLoop({
  reachOutCount,
  size = 56,
  name,
}: {
  reachOutCount: number | null | undefined;
  size?: number;
  name: string;
}) {
  const stage = duckytinStageFromReachOuts(reachOutCount);
  const source = loops[stage];
  if (!source) {
    return (
      <Image
        accessibilityLabel={`${name} duckytin`}
        source={stills[stage]}
        style={{ width: size, height: size, resizeMode: 'contain' }}
      />
    );
  }
  return <EvolveVideo source={source} size={size} name={name} stage={stage} />;
}

function EvolveVideo({ source, size, name, stage }: { source: number; size: number; name: string; stage: GrowthStage }) {
  const player = useVideoPlayer(source, (instance) => {
    instance.loop = true;
    instance.muted = true;
    instance.play();
  });
  return (
    <View style={{ width: size, height: size, overflow: 'hidden' }}>
      <VideoView
        player={player}
        style={{ width: size, height: size }}
        contentFit="contain"
        nativeControls={false}
        accessibilityLabel={`${name} evolving to stage ${stage}`}
      />
    </View>
  );
}
