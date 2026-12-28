import { InputAccessoryView, Keyboard, Platform, Pressable, Text, View } from 'react-native';

import { usePalette } from '@/theme/palette';
import { fonts } from '@/theme/tokens';

export const KEYBOARD_DONE_ID = 'ducktin-keyboard-done';

export function KeyboardDoneBar() {
  const palette = usePalette();
  if (Platform.OS !== 'ios') {
    return null;
  }
  return (
    <InputAccessoryView nativeID={KEYBOARD_DONE_ID}>
      <View
        style={{
          alignItems: 'flex-end',
          paddingHorizontal: 12,
          paddingVertical: 8,
          backgroundColor: palette.creamSoft,
          borderTopWidth: 2,
          borderColor: palette.border,
        }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Dismiss keyboard"
          onPress={() => Keyboard.dismiss()}
          style={{
            minHeight: 36,
            paddingHorizontal: 16,
            borderRadius: 999,
            borderWidth: 2,
            borderColor: palette.border,
            backgroundColor: palette.yellow,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <Text style={{ fontFamily: fonts.jakartaBold, fontSize: 14, color: palette.text }}>Done</Text>
        </Pressable>
      </View>
    </InputAccessoryView>
  );
}
