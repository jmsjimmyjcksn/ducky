import * as Sharing from 'expo-sharing';
import * as SMS from 'expo-sms';
import { Platform } from 'react-native';

import { postcardShareText } from '@/postcard/share';

export async function sharePostcardDraft(input: { note: string; personName: string; imageUri: string }): Promise<'sms' | 'share' | 'none'> {
  const message = postcardShareText(input.note, input.personName);
  if (Platform.OS !== 'web' && (await SMS.isAvailableAsync())) {
    await SMS.sendSMSAsync([], message, {
      attachments: {
        uri: input.imageUri,
        mimeType: 'image/png',
        filename: 'ducky-postcard.png',
      },
    });
    return 'sms';
  }
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(input.imageUri, {
      mimeType: 'image/png',
      dialogTitle: message,
      UTI: 'public.png',
    });
    return 'share';
  }
  return 'none';
}
