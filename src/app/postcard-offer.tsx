import { router, useLocalSearchParams } from 'expo-router';

import { AppText, Button, Screen } from '@/components/ui';

export default function PostcardOfferScreen() {
  const { personId } = useLocalSearchParams<{ personId?: string }>();
  return (
    <Screen
      footer={
        <>
          <Button
            label="Send a Ducky postcard?"
            onPress={() => router.replace({ pathname: '/postcard', params: { personId: personId ?? '' } })}
          />
          <Button label="Skip" tone="ghost" onPress={() => router.replace('/debrief-offer')} />
        </>
      }>
      <AppText size={28} weight="title">
        Send a Ducky postcard?
      </AppText>
      <AppText muted>This is optional. Skip is enough.</AppText>
    </Screen>
  );
}
