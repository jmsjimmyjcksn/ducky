import { DuckyLook } from '@/components/DuckyLook';
import { useGrowth } from '@/hooks/useGrowth';
import { useLook } from '@/hooks/useLook';

/** The dressed companion. The closet look is read from local storage on every screen. */
export function DressedDucky({ size = 180 }: { size?: number }) {
  const look = useLook();
  const stage = useGrowth();
  return <DuckyLook look={look} size={size} stage={stage} />;
}
