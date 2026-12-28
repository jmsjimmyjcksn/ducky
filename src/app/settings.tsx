import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable } from 'react-native';

import { AppText, Card, Screen } from '@/components/ui';
import { legalLinks } from '@/content/links';
import { openLegalUrl } from '@/content/open-legal';
import { strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { dailyNoteForFlock } from '@/notify/flock';
import { applyDailyNote } from '@/notify/schedule';

function Row({ label, value, onPress }: { label: string; value?: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={{ minHeight: 56, justifyContent: 'center' }}>
      <AppText weight="label">
        {label}
        {value ? ` · ${value}` : ''}
      </AppText>
    </Pressable>
  );
}

export default function SettingsScreen() {
  const { repo, refresh, snapshot } = useData();
  const profile = snapshot.profile;
  const [restoreNote, setRestoreNote] = useState('');
  const [legalNote, setLegalNote] = useState('');
  const openOrExplain = (url: string) => {
    void openLegalUrl(url).then((opened) => {
      if (!opened) {
        setLegalNote(strings.legalSoon);
      }
    });
  };
  return (
    <Screen>
      <Pressable accessibilityRole="button" onPress={() => router.back()} style={{ minHeight: 44, justifyContent: 'center' }}>
        <AppText weight="label">Back</AppText>
      </Pressable>
      <AppText size={32} weight="title">
        {strings.settings}
      </AppText>
      <Card ink>
        <Row
          label={strings.notifications}
          value={profile.notifications ? strings.oneADay : strings.off}
          onPress={() => {
            const enabled = !profile.notifications;
            void repo.setNotifications(enabled).then(async () => {
              await applyDailyNote(
                dailyNoteForFlock({
                  enabled,
                  resting: profile.restMode,
                  people: snapshot.people,
                  quests: snapshot.quests,
                  now: Date.now(),
                  peepBody: strings.peepBody,
                }),
              );
              refresh();
            });
          }}
        />
        <Row label={strings.restMode} value={profile.restMode ? strings.on : strings.off} onPress={() => router.push('/rest')} />
      </Card>
      <Card ink>
        <Row label={strings.contacts} value={strings.notShared} onPress={() => router.push('/contacts')} />
        <Row label={strings.dataPrivacy} onPress={() => router.push('/privacy')} />
        <Row label={strings.readPrivacy} onPress={() => openOrExplain(legalLinks.privacyPolicy)} />
        <Row label={strings.termsOfUse} onPress={() => openOrExplain(legalLinks.termsOfUse)} />
        <Row label={strings.support} onPress={() => openOrExplain(legalLinks.support)} />
        {legalNote ? <AppText>{legalNote}</AppText> : null}
      </Card>
      <Card ink>
        <Row
          label={profile.plan === 'monthly' ? strings.plusBenefitsOn : strings.subscriptionSpots}
          value={profile.plan === 'monthly' ? strings.monthly : strings.freePlan}
          onPress={() => router.push('/subscription')}
        />
        <Row
          label={strings.restore}
          onPress={() => {
            void repo.restorePurchases().then((result) => {
              refresh();
              setRestoreNote(result.message);
            });
          }}
        />
        {restoreNote ? <AppText>{restoreNote}</AppText> : null}
        {repo.storeMode() === 'mock' ? (
          <AppText size={13} muted>
            {strings.storeStandIn}
          </AppText>
        ) : null}
      </Card>
      <Card ink>
        <Row label={strings.exportData} onPress={() => router.push('/privacy')} />
        <Row label={strings.deleteAccount} onPress={() => router.push('/delete')} />
      </Card>
      <AppText size={12} center muted>
        {strings.about}
      </AppText>
    </Screen>
  );
}
