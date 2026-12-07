import { router } from 'expo-router';

import { Ducky } from '@/components/Ducky';
import { AppText, Button, Card, Screen } from '@/components/ui';
import { strings } from '@/content/strings';
import { colors } from '@/theme/tokens';

export default function ContactsScreen() {
  return (
    <Screen
      footer={
        <>
          <Button label={strings.chooseContacts} onPress={() => router.push('/add')} />
          <Button label={strings.notNow} tone="outline" onPress={() => router.back()} />
        </>
      }>
      <Ducky pose="curious" size={120} />
      <AppText size={34} weight="title">
        {strings.contactsTitle}
      </AppText>
      <Card>
        <AppText size={13} weight="label" color={colors.textSecondary}>
          {strings.whyWeAsk}
        </AppText>
        <AppText>{strings.contactsWhy1}</AppText>
        <AppText>{strings.contactsWhy2}</AppText>
        <AppText>{strings.contactsWhy3}</AppText>
      </Card>
      <AppText center color={colors.textSecondary}>
        {strings.contactsType}
      </AppText>
    </Screen>
  );
}
