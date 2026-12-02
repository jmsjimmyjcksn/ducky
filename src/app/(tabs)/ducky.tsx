import { router } from 'expo-router';
import { View } from 'react-native';

import { Ducky } from '@/components/Ducky';
import { AppText, Button, Card, GuiltBanner, ProgressBar, Screen } from '@/components/ui';
import { lexicon, strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { awardFeathers } from '@/game/rules';
import { colors } from '@/theme/tokens';

export default function DuckyScreen() {
  const { snapshot } = useData();
  const profile = snapshot.profile;
  const open = snapshot.quests.filter((quest) => quest.status === 'open');
  const progress = awardFeathers(profile.feathers, 0);
  return (
    <Screen tabbed>
      <AppText size={28} weight="title">
        {lexicon.companion}
      </AppText>
      <View style={{ alignItems: 'center' }}>
        <Ducky pose={profile.restMode ? 'sleepy' : 'happy'} size={210} />
      </View>
      {open.length > 0 && !profile.restMode ? (
        <GuiltBanner
          title={strings.duckyMisses}
          detail={strings.questsWaiting(open.length)}
          action={strings.doIt}
          onAction={() => router.push('/(tabs)/quests')}
        />
      ) : null}
      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <AppText size={24} weight="title">
            {strings.level(progress.level)}
          </AppText>
          <AppText weight="label">{profile.feathers}</AppText>
        </View>
        <ProgressBar progress={progress.progress} />
        <AppText color={colors.textSecondary}>{strings.toNext(progress.remaining, progress.level + 1)}</AppText>
        <AppText color={colors.textSecondary}>
          {strings.yourStreak}: {profile.streakCount} · {profile.streakFreezes} freezes
        </AppText>
      </Card>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Button label={strings.closet} tone="outline" onPress={() => router.push('/closet')} />
        </View>
        <View style={{ flex: 1 }}>
          <Button label={profile.restMode ? strings.wake : strings.restMode} tone="outline" onPress={() => router.push('/rest')} />
        </View>
      </View>
      <Button label={strings.settings} tone="ghost" onPress={() => router.push('/settings')} />
      <Button label={strings.gift} tone="ghost" onPress={() => router.push('/gift')} />
    </Screen>
  );
}
