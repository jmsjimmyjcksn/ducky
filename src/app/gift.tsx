import { router } from 'expo-router';

import { Ducky } from '@/components/Ducky';
import { AppText, Button, Card, Screen } from '@/components/ui';
import { lexicon } from '@/content/strings';
import { useData } from '@/data/provider';
import { colors } from '@/theme/tokens';

export default function GiftScreen() {
  const { repo, refresh, snapshot } = useData();
  const profile = snapshot.profile;
  const ready = snapshot.memories.length >= 3 && !profile.giftClaimed;
  return (
    <Screen
      footer={
        <Button
          label={`Thanks, ${lexicon.companion}!`}
          onPress={() => {
            if (ready) {
              void repo.claimGift().then(() => refresh());
            }
            router.back();
          }}
        />
      }>
      <Ducky pose="celebrate" size={200} />
      <AppText size={40} weight="title" center>
        Surprise!
      </AppText>
      <AppText center color={colors.textSecondary}>
        {ready ? 'You saved 3 memories. A free gift. No catch.' : 'Keep a few memories and a gift shows up. No catch.'}
      </AppText>
      {ready ? (
        <Card>
          <AppText size={30} weight="title">
            +30 {lexicon.currency}
          </AppText>
        </Card>
      ) : null}
    </Screen>
  );
}
