import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { AppText, Button, ChoiceChip, Field, Screen } from '@/components/ui';
import { knowChips, strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { colors } from '@/theme/tokens';

export default function AddScreen() {
  const { repo, refresh } = useData();
  const [name, setName] = useState('');
  const [group, setGroup] = useState<string>('Friend');
  return (
    <Screen
      footer={
        <Button
          label={strings.addButton}
          onPress={() => {
            void repo.addPerson(name || 'Sam', group).then((result) => {
              refresh();
              if (!result.ok) {
                router.replace('/spots');
                return;
              }
              router.replace(`/person/${result.id}`);
            });
          }}
        />
      }>
      <AppText size={36} weight="title">
        {strings.addPerson}
      </AppText>
      <AppText color={colors.textSecondary}>{strings.addPersonBody}</AppText>
      <Field value={name} onChangeText={setName} placeholder="Sam" />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {knowChips.map((chip) => (
          <ChoiceChip key={chip} label={chip} selected={group === chip} onPress={() => setGroup(chip)} />
        ))}
      </View>
    </Screen>
  );
}
