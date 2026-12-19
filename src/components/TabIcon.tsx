import { Image, View } from 'react-native';

import { colors } from '@/theme/tokens';

export type TabIconName = 'home' | 'quests' | 'debrief' | 'ducky' | 'memories';

/** Drawn icons so the tab bar shows on web, Expo Go, and a development build. */
export function TabIcon({ name, selected, size = 22 }: { name: TabIconName; selected: boolean; size?: number }) {
  const ink = colors.text;
  const fill = selected ? colors.yellow : 'transparent';
  if (name === 'ducky') {
    return (
      <Image
        accessibilityIgnoresInvertColors
        source={require('@/assets/ducky/ducky-happy.png')}
        style={{ width: size + 6, height: size + 6, resizeMode: 'contain' }}
      />
    );
  }
  if (name === 'home') {
    return (
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'flex-end' }}>
        <View style={{ width: size * 0.72, height: size * 0.42, borderTopLeftRadius: 3, borderTopRightRadius: 3, backgroundColor: fill, borderWidth: 2, borderColor: ink }} />
        <View style={{ width: size, height: size * 0.28, borderRadius: size, backgroundColor: selected ? colors.yellowDeep : colors.surface, borderWidth: 2, borderColor: ink, marginTop: -2 }} />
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
            backgroundColor: fill,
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
        <View style={{ width: size * 0.38, height: size * 0.52, borderRadius: size, backgroundColor: fill, borderWidth: 2, borderColor: ink }} />
        <View style={{ width: size * 0.62, height: size * 0.28, borderBottomLeftRadius: size, borderBottomRightRadius: size, borderWidth: 2, borderTopWidth: 0, borderColor: ink, marginTop: -2 }} />
        <View style={{ width: 2.5, height: size * 0.16, backgroundColor: ink }} />
      </View>
    );
  }
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: size * 0.78, height: size * 0.7, borderRadius: 3, backgroundColor: fill, borderWidth: 2, borderColor: ink, flexDirection: 'row' }}>
        <View style={{ width: 2, backgroundColor: ink, marginVertical: 2, marginLeft: 3 }} />
      </View>
    </View>
  );
}
