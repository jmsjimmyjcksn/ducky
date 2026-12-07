import { router } from 'expo-router';
import { useState } from 'react';

import { AppText, Button, Field, Screen } from '@/components/ui';
import { strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { mockExtract } from '@/debrief/extract';
import { startAppleSpeech } from '@/debrief/speech';
import { colors } from '@/theme/tokens';

export default function TypeScreen() {
  const { repo, snapshot } = useData();
  const [text, setText] = useState('');
  return (
    <Screen
      footer={
        <Button
          label={strings.next}
          onPress={() => {
            void startAppleSpeech().then(async (session) => {
              const heard = text.trim() || (await session.stop());
              const draft = mockExtract(
                heard,
                snapshot.people.map((person) => ({ id: person.id, name: person.name })),
              );
              void repo.setDraft(draft).then(() => router.replace('/voice/review'));
            });
          }}
        />
      }>
      <AppText size={36} weight="title">
        {strings.typeTitle}
      </AppText>
      <AppText color={colors.textSecondary}>{strings.typeBody}</AppText>
      <AppText color={colors.textSecondary}>{strings.speechUnavailable}</AppText>
      <Field value={text} onChangeText={setText} placeholder={strings.typePlaceholder} />
      <AppText size={13} color={colors.textSecondary}>
        {strings.mockNote}
      </AppText>
    </Screen>
  );
}
