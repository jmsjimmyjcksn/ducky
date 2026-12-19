import { TapDucky } from '@/components/TapDucky';
import { AppText, Card, Screen } from '@/components/ui';
import { TAB_LABELS } from '@/fun/config';

export default function MemoriesSoonScreen() {
  return (
    <Screen tabbed>
      <TapDucky pose="happy" size={180} />
      <AppText size={32} weight="title" center>
        {TAB_LABELS.memories} are coming soon
      </AppText>
      <AppText center muted>
        Ducky is collecting stories about your duckytins.
      </AppText>
      <Card>
        <AppText weight="label">Tap Ducky</AppText>
        <AppText muted>He hops, then goes back to listening for the next story.</AppText>
      </Card>
    </Screen>
  );
}
