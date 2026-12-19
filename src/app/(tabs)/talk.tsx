import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { TapDucky } from '@/components/TapDucky';
import { AppText, Button, Screen } from '@/components/ui';
import { lexicon, strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { TAB_LABELS } from '@/fun/config';
import { colors } from '@/theme/tokens';

export default function TalkScreen() {
  const { snapshot } = useData();
  const openMic = () => {
    if (!snapshot.profile.micAsked) {
      router.push('/mic');
      return;
    }
    router.push('/voice/record');
  };
  return (
    <Screen
      tabbed
      footer={<Button label={strings.typeInstead} tone="ghost" onPress={() => router.push('/voice/type')} />}>
      <AppText weight="label" center>
        {TAB_LABELS.debrief}
      </AppText>
      <AppText size={40} weight="title" center>
        {lexicon.talkPrompt}
      </AppText>
      <TapDucky pose="quack" size={200} />
      <View style={{ alignItems: 'center' }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={TAB_LABELS.debrief}
          onPress={openMic}
          style={{
            width: 132,
            height: 132,
            borderRadius: 66,
            backgroundColor: colors.yellow,
            borderWidth: 3,
            borderColor: colors.text,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <AppText weight="label" color={colors.text}>
            {TAB_LABELS.debrief}
          </AppText>
        </Pressable>
      </View>
      <AppText weight="label" center>
        {strings.tapAndTalk}
      </AppText>
      <AppText center muted>
        {strings.tapAndTalkDetail}
      </AppText>
    </Screen>
  );
}
