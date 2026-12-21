import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { AppText, Badge, Button, Card, CopyRow, Field, GuiltBanner, Hearts, Screen } from '@/components/ui';
import { lexicon, loreLabels, strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { captureDuckytin } from '@/debrief/capture';
import { contactLabel, knownDays } from '@/game/rules';
import { dailyNoteForFlock } from '@/notify/flock';
import { applyDailyNote } from '@/notify/schedule';
import { usePalette } from '@/theme/palette';

export default function DossierScreen() {
  const palette = usePalette();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { repo, refresh, snapshot } = useData();
  const [now] = useState(() => Date.now());
  const [note, setNote] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const person = id ? snapshot.people.find((item) => item.id === id) ?? null : null;
  if (!person) {
    return (
      <Screen footer={<Button label={strings.done} onPress={() => router.replace('/(tabs)/pond')} />}>
        <AppText>{strings.emptyPond}</AppText>
      </Screen>
    );
  }
  const state = contactLabel(person.lastContactAt, now);
  const starters = snapshot.starters.filter((starter) => starter.duckytinId === person.id);
  const memories = snapshot.memories.filter((memory) => memory.duckytinId === person.id);
  const days = knownDays(person.createdAt, now);
  const removePerson = () => {
    void repo.deletePerson(person.id).then(async (removed) => {
      if (!removed) {
        return;
      }
      const remainingPeople = snapshot.people.filter((item) => item.id !== person.id);
      const remainingQuests = snapshot.quests.filter((quest) => quest.duckytinId !== person.id);
      await applyDailyNote(
        dailyNoteForFlock({
          enabled: snapshot.profile.notifications,
          resting: snapshot.profile.restMode,
          people: remainingPeople,
          quests: remainingQuests,
          now: Date.now(),
          peepBody: strings.peepBody,
        }),
      );
      refresh();
      router.replace('/(tabs)/pond');
    });
  };
  return (
    <Screen
      footer={
        confirmDelete ? (
          <>
            <Button label={strings.keepPerson(person.name)} onPress={() => setConfirmDelete(false)} />
            <Button label={strings.yesDeletePerson(person.name)} tone="outline" onPress={removePerson} />
            <AppText center muted>
              {strings.sameSize}
            </AppText>
          </>
        ) : (
          <>
            <Button
              label={strings.sayHiTo(person.name)}
              onPress={() => {
                void repo.ping(person.id).then((award) => {
                  refresh();
                  if (award.unlocked?.length) {
                    router.push('/gift');
                    return;
                  }
                  if (award.leveledUp) {
                    router.push(`/level-up?level=${award.level}`);
                  }
                });
              }}
            />
            <Button label={strings.tellAbout(person.name)} tone="outline" onPress={() => router.push('/(tabs)/talk')} />
            {state.drifting ? <Button label={strings.restPause} tone="ghost" onPress={() => router.push('/rest')} /> : null}
          </>
        )
      }>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.back()}
          style={{
            minHeight: 36,
            borderRadius: 999,
            borderWidth: 1,
            borderColor: palette.border,
            backgroundColor: palette.white,
            paddingHorizontal: 12,
            justifyContent: 'center',
          }}>
          <AppText size={14} weight="label">
            ← Back
          </AppText>
        </Pressable>
        <Badge label={person.groupName} tone={person.groupName === 'Family' ? 'blush' : 'cream'} />
      </View>
      <AppText size={32} weight="display">
        {person.name}
      </AppText>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Hearts count={person.hearts} />
        <AppText muted>
          {lexicon.levels[person.hearts - 1]} · {lexicon.affinityName}
        </AppText>
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {[
          { label: strings.known, value: String(days) },
          { label: 'Vibe', value: state.label },
          { label: 'Priority', value: person.energy },
        ].map((item) => (
          <View
            key={item.label}
            style={{
              flex: 1,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: palette.border,
              backgroundColor: palette.white,
              padding: 10,
              gap: 4,
            }}>
            <AppText size={12} muted>
              {item.label}
            </AppText>
            <AppText size={16} weight="label">
              {item.value}
            </AppText>
          </View>
        ))}
      </View>
      {state.drifting ? (
        <GuiltBanner
          title={strings.missesYou(person.name)}
          detail={strings.noRushHi}
          action={strings.doIt}
          onAction={() => {
            void repo.ping(person.id).then(() => refresh());
          }}
        />
      ) : null}
      <AppText size={20} weight="title">
        {strings.loreTitle}
      </AppText>
      <AppText muted>{strings.loreHint}</AppText>
      <Field value={note} onChangeText={setNote} placeholder="Tell Ducky..." />
      <Button
        label={strings.saveLore}
        tone="outline"
        onPress={() => {
          const text = note.trim();
          if (!text) {
            return;
          }
          const [group] = captureDuckytin({
            text,
            source: 'dossier',
            personId: person.id,
            personName: person.name,
            people: snapshot.people.map((item) => ({ id: item.id, name: item.name })),
            existingQuestTitles: snapshot.quests.filter((quest) => quest.duckytinId === person.id).map((quest) => quest.title),
          });
          if (!group) {
            return;
          }
          void repo.saveCaptured({
            personId: person.id,
            personName: person.name,
            memories: group.lore,
            quests: group.quests,
          }).then(() => {
            setNote('');
            refresh();
          });
        }}
      />
      {memories.length === 0 ? (
        <AppText muted>{strings.loreEmpty}</AppText>
      ) : (
        memories.map((memory) => (
          <Card key={memory.id}>
            <Badge label={loreLabels[memory.kind] ?? memory.kind} tone="cream" />
            {editing === memory.id ? <Field value={editTitle} onChangeText={setEditTitle} /> : <AppText size={18} weight="label">{memory.title}</AppText>}
            <AppText size={14} muted>
              {memory.detail}
            </AppText>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <View style={{ flex: 1 }}>
                <Button
                  label={editing === memory.id ? strings.saveLore : strings.editLore}
                  tone="outline"
                  onPress={() => {
                    if (editing === memory.id) {
                      void repo.updateMemory(memory.id, editTitle || memory.title, memory.detail).then(() => {
                        setEditing(null);
                        refresh();
                      });
                      return;
                    }
                    setEditing(memory.id);
                    setEditTitle(memory.title);
                  }}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Button
                  label={strings.deleteLore}
                  tone="outline"
                  onPress={() => {
                    void repo.deleteMemory(memory.id).then(() => refresh());
                  }}
                />
              </View>
            </View>
          </Card>
        ))
      )}
      {starters.length > 0 ? (
        <>
          <AppText size={13} weight="label" muted>
            {strings.zeroBrain} · {strings.tapToCopy}
          </AppText>
          {starters.map((starter) => (
            <CopyRow key={starter.id} text={starter.text} />
          ))}
        </>
      ) : null}
      <Button label={lexicon.memories} tone="outline" onPress={() => router.push(`/memories/${person.id}`)} />
      {confirmDelete ? (
        <Card>
          <AppText weight="label">{strings.deletePersonTitle(person.name)}</AppText>
          <AppText muted>{strings.deletePersonBody(person.name)}</AppText>
        </Card>
      ) : (
        <Button label={strings.deletePerson(person.name)} tone="ghost" onPress={() => setConfirmDelete(true)} />
      )}
    </Screen>
  );
}
