import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { Image, Keyboard, Platform, TextInput, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { KEYBOARD_DONE_ID } from '@/components/keyboard';
import { BackButton, StickerButton } from '@/components/sticker';
import { AppText } from '@/components/ui';
import { useData } from '@/data/provider';
import { useGrowth } from '@/hooks/useGrowth';
import { sharePostcardDraft } from '@/postcard/draft';
import { usePalette } from '@/theme/palette';
import { fonts, stickerShadow } from '@/theme/tokens';

export default function PostcardScreen() {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const { personId, note: initialNote } = useLocalSearchParams<{ personId?: string; note?: string }>();
  const { repo, refresh, snapshot } = useData();
  const person = snapshot.people.find((item) => item.id === personId) ?? snapshot.people[0];
  const stage = useGrowth();
  const [note, setNote] = useState(initialNote ?? '');
  const [shareNote, setShareNote] = useState<string | null>(null);
  const cardRef = useRef<ComponentRef<typeof View>>(null);
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: palette.cream,
        paddingTop: insets.top + 16,
        paddingHorizontal: 24,
        paddingBottom: insets.bottom + 16,
      }}>
      <BackButton onPress={() => router.back()} label="Back to Send a Postcard" />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 }}>
        <AppText size={20} weight="title" center>
          Write the back.
        </AppText>
        <View ref={cardRef} collapsable={false} style={{ width: '100%', aspectRatio: 3 / 2, borderRadius: 24, overflow: 'hidden', boxShadow: stickerShadow.card }}>
          <Image
            accessibilityLabel="Postcard back with message lines, Ducky stamp, and footprints"
            source={require('@/assets/redesign/postcards/back.webp')}
            style={{ width: '100%', height: '100%', resizeMode: 'cover' }}
          />
          <View style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, flexDirection: 'row', padding: 16 }}>
            <View style={{ flex: 1, paddingTop: 28, paddingRight: 10 }}>
              <TextInput
                value={note}
                onChangeText={setNote}
                multiline
                inputAccessoryViewID={Platform.OS === 'ios' ? KEYBOARD_DONE_ID : undefined}
                placeholder="A few kind words…"
                placeholderTextColor={palette.textSubtle}
                style={{
                  minHeight: 72,
                  fontFamily: fonts.jakarta,
                  fontSize: 13,
                  lineHeight: 18,
                  color: palette.text,
                  backgroundColor: 'rgba(255,249,235,0.9)',
                  borderRadius: 8,
                  padding: 6,
                }}
              />
            </View>
            <View style={{ flex: 1, justifyContent: 'flex-end', paddingLeft: 10, paddingBottom: 18 }}>
              <AppText size={13} weight="label">
                {person ? `For ${person.name}` : 'For a friend'}
              </AppText>
            </View>
          </View>
        </View>
        <AppText size={13} muted center>
          A friend link is not hosted yet. Send puts the postcard picture into the message draft.
        </AppText>
        {shareNote ? (
          <AppText size={13} muted center>
            {shareNote}
          </AppText>
        ) : null}
      </View>
      <StickerButton
        label="Send postcard"
        onPress={() => {
          if (!person) {
            router.replace('/(tabs)/today');
            return;
          }
          Keyboard.dismiss();
          void repo.savePostcard(person.id, note, stage).then(async () => {
            refresh();
            try {
              const imageUri = await captureRef(cardRef, { format: 'png', quality: 1, result: 'tmpfile' });
              const how = await sharePostcardDraft({ note, personName: person.name, imageUri });
              if (how === 'none') {
                setShareNote('The postcard picture is saved on this phone. Messages could not open here.');
                return;
              }
            } catch {
              setShareNote('The postcard picture could not be attached. The note is still saved on this phone.');
              return;
            }
            router.replace({ pathname: '/postcard-sent', params: { personId: person.id } });
          });
        }}
      />
    </View>
  );
}
