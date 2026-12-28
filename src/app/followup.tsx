import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { DressedDucky } from '@/components/DressedDucky';
import { AppText, Button, Card, Field, Screen } from '@/components/ui';
import { strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { captureDuckytin } from '@/debrief/capture';

function questionsFrom(value: string | string[] | undefined): string[] {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) {
    return [];
  }
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string').slice(0, 3) : [];
  } catch {
    return [];
  }
}

export default function FollowUpScreen() {
  const params = useLocalSearchParams<{ personId?: string; q?: string; feathers?: string; level?: string; up?: string; hatch?: string }>();
  const { repo, refresh, snapshot } = useData();
  const questions = questionsFrom(params.q);
  const [answers, setAnswers] = useState<string[]>(() => questions.map(() => ''));
  const person = snapshot.people.find((item) => item.id === params.personId) ?? null;
  const finish = () => {
    if (params.up === '1') {
      router.replace(`/level-up?level=${params.level ?? '1'}`);
      return;
    }
    if (params.feathers) {
      router.replace(`/voice/saved?feathers=${params.feathers}&level=${params.level ?? '1'}&hatch=${params.hatch ?? '0'}`);
      return;
    }
    router.replace(person ? `/person/${person.id}` : '/(tabs)/today');
  };
  const save = () => {
    if (!person) {
      finish();
      return;
    }
    const openTitles = snapshot.quests.filter((quest) => quest.duckytinId === person.id && quest.status === 'open').map((quest) => quest.title);
    const existing = snapshot.memories
      .filter((memory) => memory.duckytinId === person.id)
      .map((memory) => ({
        kind: memory.kind,
        title: memory.title,
        detail: memory.detail,
        source: memory.source,
        aboutDate: memory.aboutDate,
      }));
    void (async () => {
      for (const answer of answers) {
        const text = answer.trim();
        if (!text) {
          continue;
        }
        const [group] = captureDuckytin({
          text,
          source: 'followup',
          personId: person.id,
          personName: person.name,
          people: snapshot.people.map((item) => ({ id: item.id, name: item.name })),
          existing,
          existingQuestTitles: openTitles,
        });
        if (group) {
          await repo.saveCaptured({
            personId: person.id,
            personName: person.name,
            memories: group.lore,
            quests: group.quests,
          });
        }
      }
      refresh();
      finish();
    })();
  };
  return (
    <Screen
      footer={
        <>
          <Button label={strings.followSave} onPress={save} />
          <Button label={strings.followSkip} tone="ghost" onPress={finish} />
        </>
      }>
      <DressedDucky size={140} />
      <AppText size={32} weight="title">
        {strings.followTitle}
      </AppText>
      <AppText muted>{person ? strings.pondAsk(person.name.split(' ')[0] ?? person.name) : strings.followBody}</AppText>
      <AppText muted>{strings.followBody}</AppText>
      {questions.map((question, index) => (
        <Card key={question}>
          <AppText weight="label">{question}</AppText>
          <Field
            value={answers[index] ?? ''}
            placeholder={strings.tellDucky}
            onChangeText={(value) =>
              setAnswers((current) => current.map((answer, answerIndex) => (answerIndex === index ? value : answer)))
            }
          />
        </Card>
      ))}
    </Screen>
  );
}
