import { router } from 'expo-router';
import { useState } from 'react';

import { AppText, Button, Field, Screen } from '@/components/ui';
import { strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { draftFromTranscript, needsDebriefDisclosure } from '@/debrief/prepare';

export default function TypeScreen() {
  const { repo, refresh, snapshot } = useData();
  const [text, setText] = useState('');
  return (
    <Screen
      footer={
        <Button
          label={strings.next}
          onPress={() => {
            const heard = text.trim();
            if (!heard) {
              return;
            }
            const people = snapshot.people.map((person) => ({ id: person.id, name: person.name }));
            void (async () => {
              if (needsDebriefDisclosure(snapshot.profile.debriefAiConsent)) {
                await repo.setDraft({
                  transcript: heard,
                  personId: null,
                  personName: 'Someone',
                  memories: [],
                  quests: [],
                  followUps: [],
                  questTitle: '',
                  questSource: heard.slice(0, 80),
                  energyMinutes: 2,
                  captures: [],
                });
                refresh();
                router.replace('/voice/disclose');
                return;
              }
              const draft = await draftFromTranscript(heard, people, snapshot.profile.debriefAiConsent);
              await repo.setDraft(draft);
              refresh();
              router.replace('/voice/review');
            })();
          }}
        />
      }>
      <AppText size={36} weight="title">
        {strings.typeTitle}
      </AppText>
      <AppText muted>{strings.typeBody}</AppText>
      <Field value={text} onChangeText={setText} placeholder={strings.typePlaceholder} />
      <AppText size={13} muted>
        {strings.mockNote}
      </AppText>
    </Screen>
  );
}
