import { router } from 'expo-router';
import { View } from 'react-native';

import { Ducky } from '@/components/Ducky';
import { AppText, Button, ChoiceChip, Screen } from '@/components/ui';
import { strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { colors } from '@/theme/tokens';

const looks = ['none', 'beanie', 'scarf', 'party', 'phones'] as const;

export default function ClosetScreen() {
  const { repo, refresh, snapshot } = useData();
  const profile = snapshot.profile;
  return (
    <Screen footer={<Button label="Wear it" onPress={() => router.back()} />}>
      <AppText size={32} weight="title">
        {strings.closet}
      </AppText>
      <Ducky pose={profile.look === 'party' ? 'celebrate' : 'happy'} size={220} />
      <AppText center color={colors.textSecondary}>
        Just for fun. It never changes your Feathers.
      </AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {looks.map((look) => (
          <ChoiceChip
            key={look}
            label={look === 'party' && !profile.partyHat ? 'Party hat later' : look}
            selected={profile.look === look}
            onPress={() => {
              if (look === 'party' && !profile.partyHat) {
                return;
              }
              void repo.setLook(look).then(() => refresh());
            }}
          />
        ))}
      </View>
    </Screen>
  );
}
