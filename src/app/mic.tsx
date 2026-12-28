import { router } from 'expo-router';
import { useState } from 'react';
import { Linking } from 'react-native';

import { DressedDucky } from '@/components/DressedDucky';
import { AppText, Button, Screen } from '@/components/ui';
import { strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { requestDebriefPermissions } from '@/debrief/speech';

export default function MicScreen() {
  const { repo, refresh } = useData();
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const finishAsk = () => {
    void repo.setMicAsked().then(() => {
      refresh();
    });
  };

  const allow = () => {
    if (busy) {
      return;
    }
    setBusy(true);
    void requestDebriefPermissions()
      .then((permission) => {
        finishAsk();
        if (permission.granted) {
          router.replace('/voice/record');
          return;
        }
        setMessage(permission.message ?? strings.speechUnavailable);
      })
      .finally(() => {
        setBusy(false);
      });
  };

  const typeInstead = () => {
    finishAsk();
    router.replace('/voice/type');
  };

  return (
    <Screen
      footer={
        <>
          <Button label={strings.micAllow} onPress={allow} />
          {message ? <Button label={strings.openSettings} tone="outline" onPress={() => void Linking.openSettings()} /> : null}
          <Button label={strings.micType} tone="outline" onPress={typeInstead} />
        </>
      }>
      <AppText size={44} weight="title" center>
        {strings.micTitle}
      </AppText>
      <DressedDucky size={220} />
      <AppText center muted>
        {strings.micBody}
      </AppText>
      {message ? <AppText center>{message}</AppText> : null}
    </Screen>
  );
}
