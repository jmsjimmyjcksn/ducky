import { Redirect, router } from 'expo-router';

import { AppText, Button, Screen } from '@/components/ui';
import { flags, strings } from '@/content/strings';

export default function TrialScreen() {
  if (!flags.freeTrial) {
    return (
      <Screen footer={<Button label={strings.notNow} onPress={() => router.back()} />}>
        <AppText size={32} weight="title">
          {strings.trialHidden}
        </AppText>
      </Screen>
    );
  }
  return <Redirect href="/subscription" />;
}
