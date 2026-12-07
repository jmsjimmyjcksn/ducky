import { File, Paths } from 'expo-file-system';
import { shareAsync } from 'expo-sharing';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable } from 'react-native';

import { AppText, Button, Card, Screen } from '@/components/ui';
import { strings } from '@/content/strings';
import { useRepo } from '@/data/provider';
import { colors } from '@/theme/tokens';

async function shareExport(json: string): Promise<void> {
  if (process.env.EXPO_OS === 'web' && typeof document !== 'undefined') {
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ducktin-export.json';
    link.click();
    URL.revokeObjectURL(url);
    return;
  }
  const file = new File(Paths.cache, 'ducktin-export.json');
  file.write(json);
  await shareAsync(file.uri);
}

export default function PrivacyScreen() {
  const repo = useRepo();
  const [note, setNote] = useState('');
  return (
    <Screen
      footer={
        <>
          <Button
            label={strings.exportData}
            tone="outline"
            onPress={() => {
              void repo.exportJson().then((json) => shareExport(json)).then(() => setNote(strings.exported));
            }}
          />
          <Button label={strings.readPrivacy} tone="ghost" onPress={() => setNote(strings.privacyPolicy)} />
        </>
      }>
      <Pressable accessibilityRole="button" onPress={() => router.back()} style={{ minHeight: 44, justifyContent: 'center' }}>
        <AppText weight="label">Back</AppText>
      </Pressable>
      <AppText size={32} weight="title">
        {strings.dataPrivacy}
      </AppText>
      <Card>
        <AppText weight="label">{strings.privacyLead}</AppText>
      </Card>
      <Card ink>
        <AppText weight="label">{strings.voiceNotes}</AppText>
        <AppText color={colors.textSecondary}>{strings.voiceWhy}</AppText>
        <AppText weight="label">{strings.names}</AppText>
        <AppText color={colors.textSecondary}>{strings.namesWhy}</AppText>
        <AppText weight="label">{strings.memories}</AppText>
        <AppText color={colors.textSecondary}>{strings.memoriesWhy}</AppText>
        <AppText weight="label">{strings.contacts}</AppText>
        <AppText color={colors.textSecondary}>{strings.contactsWhyShort}</AppText>
      </Card>
      {note ? <AppText>{note}</AppText> : null}
    </Screen>
  );
}
