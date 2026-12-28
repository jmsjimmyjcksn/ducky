import { router } from 'expo-router';
import { useState } from 'react';

import { DressedDucky } from '@/components/DressedDucky';
import { AppText, Button, Card, Screen } from '@/components/ui';
import { pickContact } from '@/contacts/pick';
import { strings } from '@/content/strings';
import { useData } from '@/data/provider';

export default function ContactsScreen() {
  const { repo, refresh, snapshot } = useData();
  const [note, setNote] = useState('');
  const choose = () => {
    void repo.canAddPerson().then(async (allowed) => {
      if (!allowed) {
        router.replace('/spots');
        return;
      }
      const picked = await pickContact();
      if (picked.status === 'denied' || picked.status === 'unavailable') {
        setNote(strings.contactsDenied);
        return;
      }
      if (picked.status === 'cancelled') {
        return;
      }
      const added = await repo.addPerson(picked.name, 'Friend');
      refresh();
      if (!added.ok) {
        router.replace('/spots');
        return;
      }
      router.replace(`/person/${added.id}`);
    });
  };
  return (
    <Screen
      footer={
        <>
          <Button label={strings.chooseContacts} onPress={choose} />
          <Button label={strings.contactsType} tone="outline" onPress={() => router.push('/add')} />
          <Button label={strings.notNow} tone="ghost" onPress={() => router.back()} />
        </>
      }>
      <DressedDucky size={140} />
      <AppText size={34} weight="title">
        {strings.contactsTitle}
      </AppText>
      <Card>
        <AppText size={13} weight="label" muted>
          {strings.whyWeAsk}
        </AppText>
        <AppText>{strings.contactsWhy1}</AppText>
        <AppText>{strings.contactsWhy2}</AppText>
        <AppText>{strings.contactsWhy3}</AppText>
      </Card>
      <AppText center muted>
        {strings.contactsVoice}
      </AppText>
      {note ? <AppText center>{note}</AppText> : null}
      <AppText center muted>
        {snapshot.people.length} saved
      </AppText>
    </Screen>
  );
}
