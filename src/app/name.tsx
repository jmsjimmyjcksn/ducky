import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Ducky } from '@/components/Ducky';
import { AppText, Button, ChoiceChip, Field, Screen } from '@/components/ui';
import { nameSuggestions, strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { colors } from '@/theme/tokens';

export default function NameScreen() {
  const { repo, refresh, snapshot } = useData();
  const [name, setName] = useState(snapshot.profile.pendingName || 'Sam');
  const trimmed = name.trim();
  return (
    <Screen
      footer={
        <Button
          label={strings.nameButton(trimmed || 'Sam')}
          onPress={() => {
            void repo.setPending(trimmed || 'Sam', snapshot.profile.pendingGroup).then(() => repo.setStage('chip')).then(() => {
              refresh();
              router.replace('/chip');
            });
          }}
        />
      }>
      <AppText size={44} weight="title">
        {strings.nameTitle}
      </AppText>
      <AppText color={colors.textSecondary}>{strings.nameBody}</AppText>
      <Field value={name} onChangeText={setName} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {nameSuggestions.map((suggestion) => (
          <ChoiceChip key={suggestion} label={suggestion} selected={name === suggestion} onPress={() => setName(suggestion)} />
        ))}
      </View>
      <Ducky pose="curious" size={160} />
    </Screen>
  );
}
