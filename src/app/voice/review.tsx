import { router } from 'expo-router';
import { useState } from 'react';

import { View } from 'react-native';

import { DressedDucky } from '@/components/DressedDucky';
import { AppText, Button, Card, Field, Screen } from '@/components/ui';
import { lexicon, loreLabels, strings } from '@/content/strings';
import { useData } from '@/data/provider';
import type { DebriefDraft } from '@/data/types';
import { draftFromTranscript } from '@/debrief/prepare';

export default function ReviewScreen() {
  const { repo, refresh, snapshot } = useData();
  const [edited, setDraft] = useState<DebriefDraft | null>(null);
  const draft = edited ?? snapshot.draft;
  if (!draft) {
    return (
      <Screen footer={<Button label={strings.talkTo} onPress={() => router.replace('/voice/record')} />}>
        <AppText>{strings.noQuestsBody}</AppText>
      </Screen>
    );
  }
  const groups = draft.captures?.length ? draft.captures : [draft];
  const people = snapshot.people.map((person) => ({ id: person.id, name: person.name }));
  return (
    <Screen
      footer={
        <Button
          label={lexicon.saveButton}
          onPress={() => {
            if (!draft.personId && !snapshot.people.some((person) => person.name.toLowerCase() === draft.personName.trim().toLowerCase())) {
              return;
            }
            void repo.saveDebrief(draft).then((award) => {
              refresh();
              const hatch = snapshot.memories.length === 0 ? '1' : '0';
              if (award.followUps.length > 0 && !snapshot.profile.restMode) {
                router.replace({
                  pathname: '/followup',
                  params: {
                    personId: award.personId,
                    q: JSON.stringify(award.followUps),
                    feathers: String(award.feathers),
                    level: String(award.level),
                    up: award.leveledUp ? '1' : '0',
                    hatch,
                  },
                });
                return;
              }
              if (award.leveledUp) {
                router.replace(`/level-up?level=${award.level}`);
                return;
              }
              router.replace(`/voice/saved?feathers=${award.feathers}&level=${award.level}&hatch=${hatch}`);
            });
          }}
        />
      }>
      <AppText weight="label">{strings.readyToSave}</AppText>
      <DressedDucky size={120} />
      <AppText size={26} weight="title">
        {strings.heardTitle}
      </AppText>
      <AppText muted>{strings.heardDetail}</AppText>
      <Card>
        <AppText size={13} weight="label" muted>
          {strings.youSaidLabel}
        </AppText>
        <Field
          value={draft.transcript}
          onChangeText={(transcript) => {
            void draftFromTranscript(transcript, people, snapshot.profile.debriefAiConsent, draft.personName).then((next) => {
              setDraft({
                ...next,
                personId: draft.personId ?? next.personId,
                personName: draft.personId ? draft.personName : next.personName,
              });
            });
          }}
        />
      </Card>
      <Card ink>
        <AppText size={13} muted>
          Who is this debrief about?
        </AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {snapshot.people.map((person) => (
            <Button
              key={person.id}
              label={person.name}
              tone={draft.personId === person.id ? 'primary' : 'outline'}
              onPress={() =>
                setDraft({
                  ...draft,
                  personId: person.id,
                  personName: person.name,
                  captures: draft.captures.map((group, index) =>
                    index === 0 ? { ...group, personId: person.id, personName: person.name } : group,
                  ),
                })
              }
            />
          ))}
        </View>
        <Button label="Add a person" tone="outline" onPress={() => router.push({ pathname: '/add', params: { from: 'debrief' } })} />
        {!draft.personId ? <AppText size={13}>Choose a person, or add one, before saving.</AppText> : null}
      </Card>
      {groups.map((group) => (
        <Card key={group.personName}>
          <AppText weight="label">{group.personName}</AppText>
          <AppText size={13} weight="label" muted>
            Thought notes
          </AppText>
          {group.memories.length === 0 ? <AppText muted>No thought notes drafted.</AppText> : null}
          {group.memories.map((memory) => (
            <AppText key={`${memory.kind}-${memory.title}`} muted>
              {loreLabels[memory.kind] ?? memory.kind}: {memory.title}
            </AppText>
          ))}
          <AppText size={13} weight="label" muted>
            Quests to fulfill
          </AppText>
          {group.quests.length === 0 ? <AppText muted>No quests drafted.</AppText> : null}
          {group.quests.map((quest) => (
            <AppText key={quest.title}>
              {quest.title}
              {quest.dueAt ? ` · ${strings.dueOn(quest.dueAt)}` : ''}
            </AppText>
          ))}
        </Card>
      ))}
      {draft.followUps.length > 0 ? (
        <Card ink>
          <AppText size={13} weight="label" muted>
            {strings.followTitle}
          </AppText>
          {draft.followUps.map((question) => (
            <AppText key={question}>{question}</AppText>
          ))}
        </Card>
      ) : null}
      <AppText size={13} muted>
        {strings.mockNote}
      </AppText>
    </Screen>
  );
}
