import { router } from 'expo-router';
import { useState } from 'react';

import { AppText, Button, Field, Screen } from '@/components/ui';
import { strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { mockExtract } from '@/debrief/extract';
import { startAppleSpeech } from '@/debrief/speech';

export default function TypeScreen() {
  const { repo, refresh, snapshot } = useData();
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
              void repo.setDraft(draft).then(() => {
                refresh();
                router.replace('/voice/review');
              });
            });
          }}
        />
      }>
      <AppText size={36} weight="title">
        {strings.typeTitle}
      </AppText>
      <AppText muted>{strings.typeBody}</AppText>
      <AppText muted>{strings.speechUnavailable}</AppText>
      <Field value={text} onChangeText={setText} placeholder={strings.typePlaceholder} />
      <AppText size={13} muted>
        {strings.mockNote}
      </AppText>
    </Screen>
  );
}
