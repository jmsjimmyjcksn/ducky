import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { DressedDucky } from '@/components/DressedDucky';
import { AppText, Button, ChoiceChip, Field, Screen } from '@/components/ui';
import { knowChips, strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { captureDuckytin } from '@/debrief/capture';

export default function AddScreen() {
  const { repo, refresh, snapshot } = useData();
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [group, setGroup] = useState<string>('Friend');
  return (
    <Screen
      footer={
        <Button
          label={strings.addButton}
          onPress={() => {
            void repo.addPerson(name || 'Sam', group).then(async (result) => {
              if (!result.ok) {
                refresh();
                router.replace('/spots');
                return;
              }
              const personName = name.trim() || 'Sam';
              const [captured] = captureDuckytin({
                text: note.trim() || personName,
                source: 'person',
                personId: result.id,
                personName,
                now: new Date(),
              });
              if (captured && note.trim()) {
                await repo.saveCaptured({
                  personId: result.id ?? null,
                  personName,
                  memories: captured.lore,
                  quests: captured.quests,
                });
              }
              refresh();
              const questions = captured?.followUps ?? [];
              if (questions.length > 0 && !snapshot.profile.restMode) {
                router.replace({ pathname: '/followup', params: { personId: result.id, q: JSON.stringify(questions) } });
                return;
              }
              router.replace(`/person/${result.id}`);
            });
          }}
        />
      }>
      <DressedDucky size={160} />
      <AppText size={36} weight="title">
        {strings.addPerson}
      </AppText>
      <AppText muted>{strings.addPersonBody}</AppText>
      <Field value={name} onChangeText={setName} placeholder="Sam" />
      <Field value={note} onChangeText={setNote} placeholder={strings.loreHint} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {knowChips.map((chip) => (
          <ChoiceChip key={chip} label={chip} selected={group === chip} onPress={() => setGroup(chip)} />
        ))}
      </View>
    </Screen>
  );
}
