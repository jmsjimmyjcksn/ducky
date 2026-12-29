import type { GrowthStage } from '@/companion/growth';

/** Subject box on the 1024 overlay canvas: left, top, right, bottom. */
type OverlayFit = {
  width: number;
  bottom: number;
  dx: number;
  box: [number, number, number, number];
};

/** Placements are on the 1170 Young Ducky canvas. Width is the item itself, not the transparent margin. */
export const OVERLAY_FIT: Record<string, OverlayFit> = {
  'cozy-beanie': { width: 560, bottom: 378, dx: 0, box: [216, 305, 808, 739] },
  'explorer-cap': { width: 580, bottom: 398, dx: 0, box: [226, 267, 805, 754] },
  'bucket-hat': { width: 620, bottom: 415, dx: 14, box: [104, 248, 921, 775] },
  'sunny-crown': { width: 430, bottom: 318, dx: 0, box: [237, 321, 788, 688] },
  'starry-beret': { width: 540, bottom: 390, dx: 8, box: [140, 254, 888, 777] },
  'golden-halo': { width: 280, bottom: 210, dx: 0, box: [237, 236, 788, 795] },
  'flower-sprout': { width: 150, bottom: 250, dx: -150, box: [367, 258, 657, 776] },
  'round-glasses': { width: 470, bottom: 510, dx: -120, box: [147, 374, 878, 674] },
  'tiny-bowtie': { width: 150, bottom: 600, dx: -150, box: [161, 343, 864, 703] },
  'heart-scarf': { width: 360, bottom: 790, dx: -20, box: [229, 125, 797, 913] },
  'lucky-clover': { width: 120, bottom: 700, dx: -20, box: [213, 196, 799, 861] },
  'rain-boots': { width: 250, bottom: 1008, dx: -155, box: [155, 213, 873, 842] },
  'cloud-slippers': { width: 270, bottom: 1005, dx: -140, box: [102, 258, 924, 793] },
  'explorer-boots': { width: 250, bottom: 1008, dx: -150, box: [210, 257, 835, 766] },
  'golden-sneakers': { width: 250, bottom: 1005, dx: -145, box: [165, 267, 857, 785] },
  'sparkle-mittens': { width: 300, bottom: 740, dx: 190, box: [152, 272, 873, 772] },
  'cozy-cuffs': { width: 280, bottom: 740, dx: 190, box: [101, 304, 922, 740] },
  'paper-airplane': { width: 150, bottom: 640, dx: 230, box: [251, 321, 747, 710] },
  'golden-feathers': { width: 280, bottom: 760, dx: 200, box: [86, 76, 942, 940] },
};

export const BASE_ART: Record<GrowthStage, number> = {
  1: require('@/assets/closet/bases/hatchling.webp'),
  2: require('@/assets/closet/bases/baby.webp'),
  3: require('@/assets/closet/bases/young-ducky.webp'),
  4: require('@/assets/closet/bases/teen.webp'),
  5: require('@/assets/closet/bases/adult.webp'),
};

export const OVERLAY_ART: Record<string, number> = {
  'cozy-beanie': require('@/assets/closet/overlays/cozy-beanie.webp'),
  'explorer-cap': require('@/assets/closet/overlays/explorer-cap.webp'),
  'bucket-hat': require('@/assets/closet/overlays/bucket-hat.webp'),
  'sunny-crown': require('@/assets/closet/overlays/sunny-crown.webp'),
  'starry-beret': require('@/assets/closet/overlays/starry-beret.webp'),
  'golden-halo': require('@/assets/closet/overlays/golden-halo.webp'),
  'flower-sprout': require('@/assets/closet/overlays/flower-sprout.webp'),
  'round-glasses': require('@/assets/closet/overlays/round-glasses.webp'),
  'tiny-bowtie': require('@/assets/closet/overlays/tiny-bowtie.webp'),
  'heart-scarf': require('@/assets/closet/overlays/heart-scarf.webp'),
  'lucky-clover': require('@/assets/closet/overlays/lucky-clover.webp'),
  'rain-boots': require('@/assets/closet/overlays/rain-boots.webp'),
  'cloud-slippers': require('@/assets/closet/overlays/cloud-slippers.webp'),
  'explorer-boots': require('@/assets/closet/overlays/explorer-boots.webp'),
  'golden-sneakers': require('@/assets/closet/overlays/golden-sneakers.webp'),
  'sparkle-mittens': require('@/assets/closet/overlays/sparkle-mittens.webp'),
  'cozy-cuffs': require('@/assets/closet/overlays/cozy-cuffs.webp'),
  'paper-airplane': require('@/assets/closet/overlays/paper-airplane.webp'),
  'golden-feathers': require('@/assets/closet/overlays/golden-feathers.webp'),
};

export const THUMB_ART: Record<string, number> = {
  'cozy-beanie': require('@/assets/closet/thumbs/cozy-beanie.webp'),
  'explorer-cap': require('@/assets/closet/thumbs/explorer-cap.webp'),
  'bucket-hat': require('@/assets/closet/thumbs/bucket-hat.webp'),
  'sunny-crown': require('@/assets/closet/thumbs/sunny-crown.webp'),
  'starry-beret': require('@/assets/closet/thumbs/starry-beret.webp'),
  'golden-halo': require('@/assets/closet/thumbs/golden-halo.webp'),
  'flower-sprout': require('@/assets/closet/thumbs/flower-sprout.webp'),
  'round-glasses': require('@/assets/closet/thumbs/round-glasses.webp'),
  'tiny-bowtie': require('@/assets/closet/thumbs/tiny-bowtie.webp'),
  'heart-scarf': require('@/assets/closet/thumbs/heart-scarf.webp'),
  'lucky-clover': require('@/assets/closet/thumbs/lucky-clover.webp'),
  'rain-boots': require('@/assets/closet/thumbs/rain-boots.webp'),
  'cloud-slippers': require('@/assets/closet/thumbs/cloud-slippers.webp'),
  'explorer-boots': require('@/assets/closet/thumbs/explorer-boots.webp'),
  'golden-sneakers': require('@/assets/closet/thumbs/golden-sneakers.webp'),
  'sparkle-mittens': require('@/assets/closet/thumbs/sparkle-mittens.webp'),
  'cozy-cuffs': require('@/assets/closet/thumbs/cozy-cuffs.webp'),
  'paper-airplane': require('@/assets/closet/thumbs/paper-airplane.webp'),
  'golden-feathers': require('@/assets/closet/thumbs/golden-feathers.webp'),
  'quiet-white': require('@/assets/closet/backgrounds/quiet-white.webp'),
  'morning-pond': require('@/assets/closet/backgrounds/morning-pond.webp'),
  'golden-hour-reeds': require('@/assets/closet/backgrounds/golden-hour-reeds.webp'),
  'lily-pad-meadow': require('@/assets/closet/backgrounds/lily-pad-meadow.webp'),
  'cozy-sunset': require('@/assets/closet/backgrounds/cozy-sunset.webp'),
  'starlight-pond': require('@/assets/closet/backgrounds/starlight-pond.webp'),
};

export const WORN_ART: Record<string, number> = {
  'cozy-beanie': require('@/assets/closet/worn/cozy-beanie.webp'),
  'explorer-cap': require('@/assets/closet/worn/explorer-cap.webp'),
  'bucket-hat': require('@/assets/closet/worn/bucket-hat.webp'),
  'sunny-crown': require('@/assets/closet/worn/sunny-crown.webp'),
  'starry-beret': require('@/assets/closet/worn/starry-beret.webp'),
  'golden-halo': require('@/assets/closet/worn/golden-halo.webp'),
  'flower-sprout': require('@/assets/closet/worn/flower-sprout.webp'),
  'round-glasses': require('@/assets/closet/worn/round-glasses.webp'),
  'tiny-bowtie': require('@/assets/closet/worn/tiny-bowtie.webp'),
  'heart-scarf': require('@/assets/closet/worn/heart-scarf.webp'),
  'lucky-clover': require('@/assets/closet/worn/lucky-clover.webp'),
  'rain-boots': require('@/assets/closet/worn/rain-boots.webp'),
  'cloud-slippers': require('@/assets/closet/worn/cloud-slippers.webp'),
  'explorer-boots': require('@/assets/closet/worn/explorer-boots.webp'),
  'golden-sneakers': require('@/assets/closet/worn/golden-sneakers.webp'),
  'sparkle-mittens': require('@/assets/closet/worn/sparkle-mittens.webp'),
  'cozy-cuffs': require('@/assets/closet/worn/cozy-cuffs.webp'),
  'paper-airplane': require('@/assets/closet/worn/paper-airplane.webp'),
  'golden-feathers': require('@/assets/closet/worn/golden-feathers.webp'),
};

export const BACKGROUND_ART: Record<string, number> = {
  'quiet-white': require('@/assets/closet/backgrounds/quiet-white.webp'),
  'morning-pond': require('@/assets/closet/backgrounds/morning-pond.webp'),
  'golden-hour-reeds': require('@/assets/closet/backgrounds/golden-hour-reeds.webp'),
  'lily-pad-meadow': require('@/assets/closet/backgrounds/lily-pad-meadow.webp'),
  'cozy-sunset': require('@/assets/closet/backgrounds/cozy-sunset.webp'),
  'starlight-pond': require('@/assets/closet/backgrounds/starlight-pond.webp'),
};

const STAGE_CANVAS: Record<GrowthStage, number> = {
  1: 1024,
  2: 1024,
  3: 1170,
  4: 1024,
  5: 1024,
};

const STAGE_CENTER: Record<GrowthStage, number> = {
  1: 548,
  2: 533,
  3: 628,
  4: 546,
  5: 553,
};

export function overlayFrame(id: string, stage: GrowthStage, size: number) {
  const fit = OVERLAY_FIT[id];
  if (!fit) {
    return null;
  }
  const canvas = STAGE_CANVAS[stage];
  const scaleToStage = canvas / 1170;
  const subjectWidth = fit.box[2] - fit.box[0];
  const drawScale = ((fit.width * scaleToStage) / subjectWidth) * (size / canvas);
  const overlaySize = 1024 * drawScale;
  const center = STAGE_CENTER[stage] * (size / canvas);
  const left = center + fit.dx * scaleToStage * (size / canvas) - overlaySize / 2;
  const top = fit.bottom * scaleToStage * (size / canvas) - fit.box[3] * drawScale;
  return { left, top, width: overlaySize, height: overlaySize };
}
