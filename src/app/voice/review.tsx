import { router } from 'expo-router';
import { useState } from 'react';

import { Ducky } from '@/components/Ducky';
import { AppText, Button, Card, Field, Screen } from '@/components/ui';
import { lexicon, strings } from '@/content/strings';
import { useData } from '@/data/provider';
import type { DebriefDraft } from '@/data/types';
import { colors } from '@/theme/tokens';

export default function ReviewScreen() {
  const { repo, refresh, snapshot } = useData();
  const initial = snapshot.draft;
  const [draft, setDraft] = useState<DebriefDraft | null>(initial);
  if (!draft) {
    return (
      <Screen footer={<Button label={strings.talkTo} onPress={() => router.replace('/(tabs)/talk')} />}>
        <AppText>{strings.noQuestsBody}</AppText>
      </Screen>
    );
  }
  const memory = draft.memories[0];
  return (
    <Screen
      footer={
        <Button
          label={lexicon.saveButton}
          onPress={() => {
            void repo.saveDebrief(draft).then((award) => {
              refresh();
              if (award.leveledUp) {
                router.replace(`/level-up?level=${award.level}`);
                return;
              }
              router.replace(`/voice/saved?feathers=${award.feathers}&level=${award.level}`);
            });
          }}
        />
      }>
      <AppText weight="label">{strings.readyToSave}</AppText>
      <Ducky pose="happy" size={80} />
      <AppText size={26} weight="title">
        {strings.heardTitle}
      </AppText>
      <AppText color={colors.textSecondary}>{strings.heardDetail}</AppText>
      <Card ink>
        <AppText size={13} color={colors.textSecondary}>
          {strings.youTalkedTo}
        </AppText>
        <Field value={draft.personName} onChangeText={(personName) => setDraft({ ...draft, personName, personId: null })} />
        <AppText size={13}>{draft.personId ? strings.matched : strings.newPerson}</AppText>
      </Card>
      <Card>
        <AppText size={13} weight="label" color={colors.textSecondary}>
          {memory?.kind === 'preference' ? strings.orderLikes : memory?.kind === 'milestone' ? strings.milestone : strings.familyPack}
        </AppText>
        <Field
          value={memory?.title ?? ''}
          onChangeText={(title) =>
            setDraft({
              ...draft,
              memories: [{ kind: memory?.kind ?? 'milestone', title, detail: title }],
            })
          }
        />
      </Card>
      <Card ink>
        <AppText size={13} weight="label">
          {strings.newQuest} · {strings.due48}
        </AppText>
        <Field value={draft.questTitle} onChangeText={(questTitle) => setDraft({ ...draft, questTitle })} />
        <AppText color={colors.textSecondary}>{strings.youSaid(draft.questSource)}</AppText>
      </Card>
      <AppText size={13} color={colors.textSecondary}>
        {strings.mockNote}
      </AppText>
    </Screen>
  );
}
