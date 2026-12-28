import { router } from 'expo-router';

import { AppText, Button, Screen } from '@/components/ui';
import { useData } from '@/data/provider';

export default function DebriefOfferScreen() {
  const { snapshot } = useData();
  return (
    <Screen
      footer={
        <>
          <Button
            label="Debrief"
            onPress={() => {
              if (!snapshot.profile.micAsked) {
                router.replace('/mic');
                return;
              }
              router.replace('/voice/record');
            }}
          />
          <Button label="Type the debrief" tone="outline" onPress={() => router.replace('/voice/type')} />
          <Button label="Not now" tone="ghost" onPress={() => router.replace('/(tabs)/today')} />
        </>
      }>
      <AppText size={28} weight="title">
        Want to tell Ducky how it went?
      </AppText>
      <AppText muted>A short voice note becomes the memory. Typing stays a separate choice. Never required.</AppText>
    </Screen>
  );
}
