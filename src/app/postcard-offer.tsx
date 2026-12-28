import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackButton, StickerButton, StickerCard } from '@/components/sticker';
import { AppText, Field } from '@/components/ui';
import { usePalette } from '@/theme/palette';

export default function PostcardOfferScreen() {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const { personId } = useLocalSearchParams<{ personId?: string }>();
  const [note, setNote] = useState('');
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: palette.cream,
        paddingTop: insets.top + 16,
        paddingHorizontal: 24,
        paddingBottom: insets.bottom + 16,
        gap: 16,
      }}>
      <BackButton onPress={() => router.back()} />
      <AppText size={28} weight="title" center>
        Send a Ducky postcard?
      </AppText>
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <StickerCard style={{ padding: 16 }}>
          <View style={{ borderRadius: 20, borderWidth: 2, borderColor: palette.border, overflow: 'hidden' }}>
            <Image
              accessibilityLabel="Ducky waving by the spring pond on the front of a postcard"
              source={require('@/assets/redesign/postcards/front.webp')}
              style={{ width: '100%', height: 180, resizeMode: 'cover' }}
            />
          </View>
          <Field value={note} onChangeText={setNote} placeholder="A few kind words…" />
        </StickerCard>
      </View>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <StickerButton label="Skip" tone="secondary" onPress={() => router.replace('/debrief-offer')} />
        </View>
        <View style={{ flex: 1 }}>
          <StickerButton
            label="Send postcard"
            onPress={() =>
              router.replace({
                pathname: '/postcard',
                params: { personId: personId ?? '', note },
              })
            }
          />
        </View>
      </View>
    </View>
  );
}
