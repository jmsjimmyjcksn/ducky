import { router } from 'expo-router';

import { Ducky } from '@/components/Ducky';
import { AppText, Button, Screen } from '@/components/ui';
import { strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { colors } from '@/theme/tokens';

export default function MicScreen() {
  const { repo, refresh } = useData();
  const allow = (granted: boolean) => {
    void repo.setMicAsked().then(() => {
      refresh();
      router.replace(granted ? '/voice/record' : '/voice/type');
    });
  };
  return (
    <Screen
      footer={
        <>
          <Button label={strings.micAllow} onPress={() => allow(true)} />
          <Button label={strings.micType} tone="outline" onPress={() => allow(false)} />
        </>
      }>
      <AppText size={44} weight="title" center>
        {strings.micTitle}
      </AppText>
      <Ducky pose="listening" size={220} />
      <AppText center color={colors.textSecondary}>
        {strings.micBody}
      </AppText>
    </Screen>
  );
}
