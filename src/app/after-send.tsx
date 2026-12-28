import { router, useLocalSearchParams } from 'expo-router';

import { DuckyLook } from '@/components/DuckyLook';
import { AppText, Button, Screen } from '@/components/ui';
import { useData } from '@/data/provider';
import { useLook } from '@/hooks/useLook';

export default function AfterSendScreen() {
  const look = useLook();
  const { personId } = useLocalSearchParams<{ personId?: string; tier?: string }>();
  const { repo, refresh, snapshot } = useData();
  const person = snapshot.people.find((item) => item.id === personId) ?? snapshot.people[0];
  return (
    <Screen
      footer={
        <>
          <Button
            label="I sent it"
            onPress={() => {
              if (!person) {
                router.replace('/(tabs)/today');
                return;
              }
              void repo.completeMorningSend(person.id).then(() => {
                refresh();
                router.replace({ pathname: '/postcard-offer', params: { personId: person.id } });
              });
            }}
          />
          <Button label="Not yet" tone="ghost" onPress={() => router.replace('/(tabs)/today')} />
        </>
      }>
      <DuckyLook look={look} size={160} />
      <AppText size={28} weight="title" center>
        Did you reach them?
      </AppText>
      <AppText center muted>
        Ducky believes you. A postcard is optional after this.
      </AppText>
    </Screen>
  );
}
