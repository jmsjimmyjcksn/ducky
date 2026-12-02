import { router } from 'expo-router';

import { Ducky } from '@/components/Ducky';
import { AppText, Button, Screen } from '@/components/ui';
import { strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { colors } from '@/theme/tokens';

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
      <AppText center color={colors.textSecondary}>
        {strings.hatchedBody}
      </AppText>
      <Ducky pose="celebrate" size={260} />
    </Screen>
  );
}
