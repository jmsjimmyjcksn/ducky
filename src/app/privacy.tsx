import { File, Paths } from 'expo-file-system';
import { router } from 'expo-router';
import { shareAsync } from 'expo-sharing';
import { useState } from 'react';
import { Pressable } from 'react-native';

import { AppText, Button, Card, Screen } from '@/components/ui';
import { legalLinks } from '@/content/links';
import { openLegalUrl } from '@/content/open-legal';
import { strings } from '@/content/strings';
import { parseBackup, type BackupIssue } from '@/data/backup';
import { useData } from '@/data/provider';
import { readBackupFile } from '@/data/read-backup';
import { dailyNoteForFlock } from '@/notify/flock';
import { applyDailyNote } from '@/notify/schedule';

const importNotes: Record<BackupIssue, string> = {
  unreadable: strings.importUnreadable,
  'unknown-version': strings.importUnknown,
  incomplete: strings.importIncomplete,
  'too-big': strings.importTooBig,
  'over-spots': strings.importOverSpots,
};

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
  const { repo, refresh } = useData();
  const [note, setNote] = useState('');
  const bringBack = () => {
    void (async () => {
      try {
        const raw = await readBackupFile();
        if (raw == null) {
          return;
        }
        const parsed = parseBackup(raw);
        if (!parsed.ok) {
          setNote(importNotes[parsed.issue]);
          return;
        }
        await repo.replaceWithBackup(parsed.file);
        await applyDailyNote(
          dailyNoteForFlock({
            enabled: parsed.file.profile.notifications,
            resting: parsed.file.profile.restMode,
            people: parsed.file.duckytins,
            quests: parsed.file.quests,
            now: Date.now(),
            peepBody: strings.peepBody,
          }),
        );
        refresh();
        setNote(strings.imported);
      } catch {
        setNote(strings.importUnreadable);
      }
    })();
  };
  const openOrExplain = (url: string, fallback: string) => {
    void openLegalUrl(url).then((opened) => {
      if (!opened) {
        setNote(fallback);
      }
    });
  };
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
          <Button label={strings.importData} tone="outline" onPress={bringBack} />
          <Button
            label={strings.readPrivacy}
            tone="ghost"
            onPress={() => openOrExplain(legalLinks.privacyPolicy, strings.privacyPolicy)}
          />
          {note ? <AppText center>{note}</AppText> : null}
        </>
      }>
      <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => router.back()} style={{ minHeight: 44, justifyContent: 'center' }}>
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
        <AppText muted>{strings.voiceWhy}</AppText>
        <AppText weight="label">{strings.names}</AppText>
        <AppText muted>{strings.namesWhy}</AppText>
        <AppText weight="label">{strings.memories}</AppText>
        <AppText muted>{strings.memoriesWhy}</AppText>
        <AppText weight="label">{strings.contacts}</AppText>
        <AppText muted>{strings.contactsWhyShort}</AppText>
        <AppText weight="label">{strings.backupTitle}</AppText>
        <AppText muted>{strings.backupWhy}</AppText>
        <AppText weight="label">{strings.subscriptionSpots}</AppText>
        <AppText muted>{strings.purchasesWhy}</AppText>
      </Card>
      <AppText muted>{strings.importHint}</AppText>
      <Button label={strings.termsOfUse} tone="ghost" onPress={() => openOrExplain(legalLinks.termsOfUse, strings.legalSoon)} />
      <Button label={strings.support} tone="ghost" onPress={() => openOrExplain(legalLinks.support, strings.legalSoon)} />
    </Screen>
  );
}
