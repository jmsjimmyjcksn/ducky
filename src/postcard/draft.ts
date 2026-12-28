import * as Sharing from 'expo-sharing';
import * as SMS from 'expo-sms';
import { File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

import { postcardShareText } from '@/postcard/share';

function asFileUri(uri: string): string {
  if (uri.startsWith('file://') || uri.startsWith('content://') || uri.startsWith('data:')) {
    return uri;
  }
  return `file://${uri}`;
}

async function postcardPng(imageUri: string): Promise<string> {
  const source = new File(asFileUri(imageUri));
  const destination = new File(Paths.cache, 'ducky-postcard.png');
  if (destination.exists) {
    destination.delete();
  }
  await source.copy(destination);
  return destination.uri;
}

export async function sharePostcardDraft(input: { note: string; personName: string; imageUri: string }): Promise<'sms' | 'share' | 'none'> {
  const message = postcardShareText(input.note, input.personName);
  let png = asFileUri(input.imageUri);
  try {
    png = await postcardPng(input.imageUri);
  } catch {
    png = asFileUri(input.imageUri);
  }
  if (Platform.OS !== 'web') {
    try {
      if (await SMS.isAvailableAsync()) {
        await SMS.sendSMSAsync([], message, {
          attachments: {
            uri: png,
            mimeType: 'image/png',
            filename: 'ducky-postcard.png',
          },
        });
        return 'sms';
      }
    } catch {
      // Fall through to the share sheet with the PNG.
    }
  }
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(png, {
      mimeType: 'image/png',
      dialogTitle: message,
      UTI: 'public.png',
    });
    return 'share';
  }
  return 'none';
}
