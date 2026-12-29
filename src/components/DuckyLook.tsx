import { Image, View } from 'react-native';

import { canWearHat, currentGrowthStage, type GrowthStage } from '@/companion/growth';
import { BACKGROUND_ART, BASE_ART, OVERLAY_ART, WORN_ART, overlayFrame } from '@/rewards/closet-art';
import { WEAR_SLOTS, type EquippedLook } from '@/rewards/catalog';

function wornIds(look: EquippedLook, stage: GrowthStage): string[] {
  return WEAR_SLOTS.flatMap((slot) => {
    const id = look[slot];
    if (!id) {
      return [];
    }
    if (slot === 'head' && !canWearHat(stage)) {
      return [];
    }
    return [id];
  });
}

export function DuckyLook({
  look,
  size = 180,
  rounded = false,
  stage,
}: {
  look: EquippedLook;
  size?: number;
  rounded?: boolean;
  stage?: GrowthStage;
}) {
  const growth = stage ?? currentGrowthStage();
  const worn = wornIds(look, growth);
  const single = growth === 3 && worn.length === 1 ? WORN_ART[worn[0]!] : null;
  const background = BACKGROUND_ART[look.background] ?? BACKGROUND_ART['quiet-white'];
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: rounded ? size / 2 : 0,
        overflow: rounded ? 'hidden' : 'visible',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      {background ? (
        <Image source={background} style={{ position: 'absolute', width: size, height: size }} resizeMode="cover" />
      ) : null}
      {single ? (
        <Image accessibilityLabel="Ducky" source={single} style={{ width: size, height: size }} resizeMode="contain" />
      ) : (
        <>
          <Image
            accessibilityLabel="Ducky"
            source={BASE_ART[growth]}
            style={{ width: size, height: size }}
            resizeMode="contain"
          />
          {worn.map((id) => {
            const frame = overlayFrame(id, growth, size);
            const source = OVERLAY_ART[id];
            if (!frame || !source) {
              return null;
            }
            return (
              <Image
                key={id}
                source={source}
                style={{ position: 'absolute', left: frame.left, top: frame.top, width: frame.width, height: frame.height }}
                resizeMode="contain"
              />
            );
          })}
        </>
      )}
    </View>
  );
}
