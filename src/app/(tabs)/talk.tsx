import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Ducky } from '@/components/Ducky';
import { AppText, Button, Screen } from '@/components/ui';
import { lexicon, strings } from '@/content/strings';
import { useData } from '@/data/provider';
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
        {lexicon.talkTitle}
      </AppText>
      <AppText size={40} weight="title" center>
        {lexicon.talkPrompt}
      </AppText>
      <Ducky pose="listening" size={180} />
      <View style={{ alignItems: 'center' }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={strings.tapAndTalk}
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
            {strings.talkTab}
          </AppText>
        </Pressable>
      </View>
      <AppText weight="label" center>
        {strings.tapAndTalk}
      </AppText>
      <AppText center color={colors.textSecondary}>
        {strings.tapAndTalkDetail}
      </AppText>
    </Screen>
  );
}
