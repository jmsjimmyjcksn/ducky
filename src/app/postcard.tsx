import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { Image, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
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

function firstParam(value?: string | string[]): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default function PostcardScreen() {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ personId?: string | string[]; note?: string | string[] }>();
  const personId = firstParam(params.personId);
  const initialNote = firstParam(params.note);
  const { repo, refresh, snapshot } = useData();
  const person = personId ? snapshot.people.find((item) => item.id === personId) : undefined;
  const stage = useGrowth();
  const [note, setNote] = useState(initialNote ?? '');
  const [shareNote, setShareNote] = useState<string | null>(null);
  const frontRef = useRef<ComponentRef<typeof View>>(null);
  const backRef = useRef<ComponentRef<typeof View>>(null);
  if (!person) {
    return (
      <View style={{ flex: 1, backgroundColor: palette.cream, paddingTop: insets.top + 56, paddingHorizontal: 24, gap: 16 }}>
        <BackButton onPress={() => router.back()} label="Back to Send a Postcard" />
        <AppText>Choose a duckytin before writing this postcard.</AppText>
      </View>
    );
  }
  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: palette.cream }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pressable style={{ flex: 1 }} onPress={() => Keyboard.dismiss()}>
        <ScrollView
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            paddingTop: insets.top + 56,
            paddingHorizontal: 24,
            paddingBottom: insets.bottom + 16,
            gap: 16,
          }}>
          <BackButton onPress={() => router.back()} label="Back to Send a Postcard" />
          <AppText size={20} weight="title" center>
            Write the back.
          </AppText>
          <View ref={frontRef} collapsable={false} style={{ width: '100%', aspectRatio: 3 / 2, borderRadius: 24, overflow: 'hidden', boxShadow: stickerShadow.card }}>
            <Image
              accessibilityLabel={`Postcard front for ${person.name}`}
              source={require('@/assets/redesign/postcards/front.webp')}
              style={{ width: '100%', height: '100%', resizeMode: 'cover' }}
            />
          </View>
          <View ref={backRef} collapsable={false} style={{ width: '100%', aspectRatio: 3 / 2, borderRadius: 24, overflow: 'hidden', boxShadow: stickerShadow.card }}>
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
                  blurOnSubmit
                  onSubmitEditing={() => Keyboard.dismiss()}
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
                  For {person.name}
                </AppText>
              </View>
            </View>
          </View>
          <StickerButton label="Hide keyboard" tone="secondary" onPress={() => Keyboard.dismiss()} />
          <AppText size={13} muted center>
            Send puts the front and back of the postcard into the message draft for {person.name}.
          </AppText>
          {shareNote ? (
            <AppText size={13} muted center>
              {shareNote}
            </AppText>
          ) : null}
          <StickerButton
            label="Send postcard"
            onPress={() => {
              Keyboard.dismiss();
              void repo.savePostcard(person.id, note, stage).then(async () => {
                refresh();
                try {
                  const frontUri = await captureRef(frontRef, { format: 'png', quality: 1, result: 'tmpfile' });
                  const backUri = await captureRef(backRef, { format: 'png', quality: 1, result: 'tmpfile' });
                  const how = await sharePostcardDraft({
                    note,
                    personName: person.name,
                    frontUri,
                    backUri,
                  });
                  if (how === 'none') {
                    setShareNote('The postcard pictures are saved on this phone. Messages could not open here.');
                    return;
                  }
                } catch {
                  setShareNote('The postcard pictures could not be attached. The note is still saved on this phone.');
                  return;
                }
                router.replace({ pathname: '/postcard-sent', params: { personId: person.id } });
              });
            }}
          />
        </ScrollView>
      </Pressable>
    </KeyboardAvoidingView>
  );
}
