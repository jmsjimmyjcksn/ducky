import { router } from 'expo-router';
import { View } from 'react-native';

import { Ducky } from '@/components/Ducky';
import { AppText, Button, Screen } from '@/components/ui';
import { strings } from '@/content/strings';
import { useData } from '@/data/provider';

export default function HatchedScreen() {
  const { repo, refresh } = useData();
  return (
    <Screen
      footer={
        <Button
          label={strings.hatchedButton}
          onPress={() => {
            void repo.setStage('name').then(() => {
              refresh();
              router.replace('/name');
            });
          }}
        />
      }>
      <AppText size={48} weight="title" center>
        {strings.hatchedTitle}
      </AppText>
      <AppText center muted>
        {strings.hatchedBody}
      </AppText>
      <View style={{ alignItems: 'center' }}>
        <Ducky pose="happy" size={240} />
      </View>
    </Screen>
  );
}
