import { Image, View } from 'react-native';

import { usePalette } from '@/theme/palette';

export type TabIconName = 'home' | 'quests' | 'debrief' | 'ducky' | 'memories';

export function TabIcon({ name, selected, size = 22 }: { name: TabIconName; selected: boolean; size?: number }) {
  const palette = usePalette();
  const ink = selected ? palette.text : palette.textSecondary;
  if (name === 'ducky') {
    return (
      <Image
        accessibilityIgnoresInvertColors
        source={require('@/assets/redesign/cutout/young.png')}
        style={{ width: size + 6, height: size + 6, resizeMode: 'contain' }}
      />
    );
  }
  if (name === 'home') {
    return (
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'flex-end' }}>
        <View style={{ width: size * 0.72, height: size * 0.42, borderTopLeftRadius: 3, borderTopRightRadius: 3, backgroundColor: selected ? palette.yellow : 'transparent', borderWidth: 2, borderColor: ink }} />
        <View style={{ width: size, height: size * 0.28, borderRadius: size, backgroundColor: selected ? palette.cream : palette.canvas, borderWidth: 2, borderColor: ink, marginTop: -2 }} />
      </View>
    );
  }
  if (name === 'quests') {
    return (
      <View style={{ width: size, height: size, justifyContent: 'center' }}>
        <View style={{ position: 'absolute', left: 3, top: 2, width: 2.5, height: size - 4, borderRadius: 2, backgroundColor: ink }} />
        <View
          style={{
            marginLeft: 6,
            width: size * 0.62,
            height: size * 0.42,
            backgroundColor: selected ? palette.yellow : 'transparent',
            borderWidth: 2,
            borderColor: ink,
            borderTopRightRadius: 3,
            borderBottomRightRadius: 8,
          }}
        />
      </View>
    );
  }
  if (name === 'debrief') {
    return (
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: size * 0.38, height: size * 0.52, borderRadius: size, backgroundColor: palette.yellow, borderWidth: 2, borderColor: palette.text }} />
        <View style={{ width: size * 0.62, height: size * 0.28, borderBottomLeftRadius: size, borderBottomRightRadius: size, borderWidth: 2, borderTopWidth: 0, borderColor: palette.text, marginTop: -2 }} />
        <View style={{ width: 2.5, height: size * 0.16, backgroundColor: palette.text }} />
      </View>
    );
  }
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: size * 0.78, height: size * 0.7, borderRadius: 3, backgroundColor: selected ? palette.yellow : 'transparent', borderWidth: 2, borderColor: ink, flexDirection: 'row' }}>
        <View style={{ width: 2, backgroundColor: ink, marginVertical: 2, marginLeft: 3 }} />
      </View>
    </View>
  );
}
