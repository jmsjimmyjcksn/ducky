import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, View } from 'react-native';

import { AppText, Button, Screen } from '@/components/ui';
import { useData } from '@/data/provider';

export default function AlbumScreen() {
  const { repo } = useData();
  const [cards, setCards] = useState<{ id: string; note: string; status: string }[]>([]);
  useEffect(() => {
    void repo.listPostcards().then(setCards);
  }, [repo]);
  return (
    <Screen footer={<Button label="Done" onPress={() => router.replace('/(tabs)/ducky')} />}>
      <AppText size={28} weight="title">
        Postcard album
      </AppText>
      <Image
        accessibilityLabel="Five growth-stage postcards"
        source={require('@/assets/redesign/postcards/five-stage-set.webp')}
        style={{ width: '100%', height: 160, resizeMode: 'contain' }}
      />
      {cards.length === 0 ? (
        <View
          style={{
            height: 120,
            borderRadius: 16,
            borderWidth: 2,
            borderStyle: 'dashed',
            borderColor: '#261710',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <AppText muted>Empty slots stay soft outlines.</AppText>
        </View>
      ) : (
        cards.map((card) => (
          <View key={card.id} style={{ gap: 4 }}>
            <AppText weight="label">{card.status === 'returned' ? 'Returned' : 'Sent'}</AppText>
            <AppText>{card.note || 'A Ducky postcard'}</AppText>
          </View>
        ))
      )}
    </Screen>
  );
}
