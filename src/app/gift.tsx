import { router } from 'expo-router';

import { AppText, Button, Screen } from '@/components/ui';
import { lexicon } from '@/content/strings';
import { useData } from '@/data/provider';
import { EggReveal } from '@/fun/ui';

export default function GiftScreen() {
  const { repo, refresh, snapshot } = useData();
  const profile = snapshot.profile;
  const ready = snapshot.memories.length >= 3 && !profile.giftClaimed;
  return (
    <Screen footer={<Button label={`Thanks, ${lexicon.companion}!`} tone="ghost" onPress={() => router.back()} />}>
      <AppText size={40} weight="title" center>
        Surprise!
      </AppText>
      <EggReveal
        ready={ready}
        onOpen={() => {
          if (ready) {
            void repo.claimGift().then(() => refresh());
          }
        }}
      />
    </Screen>
  );
}
