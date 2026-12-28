import * as Linking from 'expo-linking';
import { useEffect, useState, type ReactNode } from 'react';
import { Modal, View } from 'react-native';

import { DressedDucky } from '@/components/DressedDucky';
import { AppText, Button, Card, Screen } from '@/components/ui';
import { strings } from '@/content/strings';
import { readDismissedRecommended, writeDismissedRecommended } from '@/update/dismiss';
import { readInstalledVersion } from '@/update/installed';
import { decideUpdate, type UpdateDecision } from '@/update/policy';
import { fetchVersionConfig } from '@/update/remote';

async function openStore(url: string): Promise<void> {
  try {
    await Linking.openURL(url);
  } catch {
    // The App Store may be unavailable in this environment.
  }
}

export function UpdateGate({ children }: { children: ReactNode }) {
  const [decision, setDecision] = useState<UpdateDecision>({ kind: 'none' });

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const [config, dismissed] = await Promise.all([fetchVersionConfig(), readDismissedRecommended()]);
      if (cancelled) {
        return;
      }
      setDecision(
        decideUpdate({
          installed: readInstalledVersion(),
          config,
          dismissedRecommended: dismissed,
        }),
      );
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (decision.kind === 'hard') {
    return (
      <Screen
        footer={
          <Button
            label={strings.updateHardButton}
            onPress={() => {
              void openStore(decision.storeUrl);
            }}
          />
        }>
        <View style={{ alignItems: 'center', gap: 16, paddingTop: 24 }}>
          <DressedDucky size={180} />
          <AppText size={32} weight="display" center>
            {strings.updateHardTitle}
          </AppText>
          <AppText center muted>
            {strings.updateHardBody}
          </AppText>
        </View>
      </Screen>
    );
  }

  return (
    <>
      {children}
      <Modal visible={decision.kind === 'soft'} transparent animationType="fade" onRequestClose={() => undefined}>
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(63, 66, 74, 0.35)',
            justifyContent: 'flex-end',
            padding: 20,
          }}>
          <Card>
            <View style={{ alignItems: 'center', gap: 12 }}>
              <DressedDucky size={120} />
              <AppText size={24} weight="display" center>
                {strings.updateSoftTitle}
              </AppText>
              <AppText center muted>
                {strings.updateSoftBody}
              </AppText>
              <Button
                label={strings.updateNow}
                onPress={() => {
                  if (decision.kind === 'soft') {
                    void openStore(decision.storeUrl);
                  }
                }}
              />
              <Button
                label={strings.updateLater}
                tone="ghost"
                onPress={() => {
                  if (decision.kind !== 'soft') {
                    return;
                  }
                  const recommended = decision.recommendedVersion;
                  void writeDismissedRecommended(recommended).then(() => {
                    setDecision({ kind: 'none' });
                  });
                }}
              />
            </View>
          </Card>
        </View>
      </Modal>
    </>
  );
}
