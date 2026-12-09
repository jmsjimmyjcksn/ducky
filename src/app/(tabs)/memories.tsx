import { Ducky } from '@/components/Ducky';
import { AppText, Screen } from '@/components/ui';
import { TAB_LABELS } from '@/fun/config';

export default function MemoriesSoonScreen() {
  return (
    <Screen tabbed>
      <Ducky pose="happy" size={200} />
      <AppText size={32} weight="title" center>
        {TAB_LABELS.memories} are coming soon
      </AppText>
      <AppText center muted>
        Ducky is collecting stories about your duckytins.
      </AppText>
    </Screen>
  );
}
