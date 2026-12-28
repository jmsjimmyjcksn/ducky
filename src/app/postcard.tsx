import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, Share } from 'react-native';

import { AppText, Button, Field, Screen } from '@/components/ui';
import { currentGrowthStage } from '@/companion/growth';
import { useData } from '@/data/provider';
import { postcardShareText } from '@/postcard/share';

export default function PostcardScreen() {
  const { personId } = useLocalSearchParams<{ personId?: string }>();
  const { repo, refresh, snapshot } = useData();
  const person = snapshot.people.find((item) => item.id === personId) ?? snapshot.people[0];
  const [note, setNote] = useState('');
  return (
    <Screen
      footer={
        <>
          <Button
            label="Keep this postcard"
            onPress={() => {
              if (!person) {
                router.replace('/(tabs)/today');
                return;
              }
              void repo.savePostcard(person.id, note, currentGrowthStage()).then(async () => {
                refresh();
                await Share.share({ message: postcardShareText(note, person.name) });
                router.replace('/album');
              });
            }}
          />
          <Button label="Skip" tone="ghost" onPress={() => router.replace('/debrief-offer')} />
        </>
      }>
      <AppText size={28} weight="title">
        Write the back
      </AppText>
      <Image
        accessibilityLabel="Postcard front"
        source={require('@/assets/redesign/postcards/front.webp')}
        style={{ width: '100%', height: 180, resizeMode: 'contain' }}
      />
      <Image
        accessibilityLabel="Postcard back"
        source={require('@/assets/redesign/postcards/back.webp')}
        style={{ width: '100%', height: 180, resizeMode: 'contain' }}
      />
      <Field value={note} onChangeText={setNote} placeholder="A short note" />
      <AppText muted>
        A friend link is not hosted yet. This keeps the postcard on this phone and can share the note as text.
      </AppText>
    </Screen>
  );
}
