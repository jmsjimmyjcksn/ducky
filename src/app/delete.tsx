import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable } from 'react-native';

import { AppText, Button, Card, Screen } from '@/components/ui';
import { strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { colors } from '@/theme/tokens';

export default function DeleteScreen() {
  const { repo, refresh } = useData();
  const [confirm, setConfirm] = useState(false);
  return (
    <Screen
      footer={
        confirm ? (
          <>
            <Button label={strings.keepAccount} onPress={() => setConfirm(false)} />
            <Button
              label={strings.yesDelete}
              tone="outline"
              onPress={() => {
                void repo.deleteEverything().then(() => {
                  refresh();
                  router.replace('/egg');
                });
              }}
            />
            <AppText center color={colors.textSecondary}>
              {strings.sameSize}
            </AppText>
          </>
        ) : (
          <>
            <Button label={strings.exportFirst} onPress={() => router.push('/privacy')} />
            <Button label={strings.deleteMyAccount} tone="outline" onPress={() => setConfirm(true)} />
          </>
        )
      }>
      <Pressable accessibilityRole="button" onPress={() => router.back()} style={{ minHeight: 44, justifyContent: 'center' }}>
        <AppText weight="label">Back</AppText>
      </Pressable>
      <AppText size={36} weight="title">
        {confirm ? strings.deleteEverything : strings.deleteTitle}
      </AppText>
      <AppText color={colors.textSecondary}>{confirm ? strings.deleteNow : strings.cannotUndo}</AppText>
      <Card>
        <AppText weight="label">{strings.whatHappens}</AppText>
        <AppText>{strings.deletePeople}</AppText>
        <AppText>{strings.deleteFeathers}</AppText>
        <AppText>{strings.deleteSub}</AppText>
      </Card>
      <AppText color={colors.textSecondary}>{strings.exportFirstHint}</AppText>
    </Screen>
  );
}
