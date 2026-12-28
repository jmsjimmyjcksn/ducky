import { router } from 'expo-router';
import { useState } from 'react';

import { AppText, Button, Screen } from '@/components/ui';
import { useData } from '@/data/provider';
import { draftFromTranscript } from '@/debrief/prepare';

export default function DebriefDiscloseScreen() {
  const { repo, refresh, snapshot } = useData();
  const [busy, setBusy] = useState(false);
  const transcript = snapshot.draft?.transcript?.trim() ?? '';
  const people = snapshot.people.map((person) => ({ id: person.id, name: person.name }));

  const finish = (consent: number) => {
    if (!transcript || busy) {
      return;
    }
    setBusy(true);
    void (async () => {
      await repo.setDebriefAiConsent(consent);
      const draft = await draftFromTranscript(transcript, people, consent, snapshot.draft?.personName);
      await repo.setDraft(draft);
      refresh();
      router.replace('/voice/review');
    })().finally(() => setBusy(false));
  };

  return (
    <Screen
      footer={
        <>
          <Button label={busy ? 'Drafting…' : 'Send the transcript'} onPress={() => finish(1)} />
          <Button label="Keep it on this phone" tone="outline" onPress={() => finish(2)} />
        </>
      }>
      <AppText size={28} weight="title">
        Draft this debrief with AI?
      </AppText>
      <AppText>
        The words from this debrief can be sent to Ducktin’s extract server so it can draft thought notes and quests. The OpenAI key stays on that server. The audio is not sent.
      </AppText>
      <AppText muted>
        Thought notes are facts and context about the person. Quests are follow-ups you can choose to do. Nothing saves until you confirm on the next screen.
      </AppText>
      <AppText muted>You can keep the debrief on this phone and use the on-device parser instead.</AppText>
    </Screen>
  );
}
