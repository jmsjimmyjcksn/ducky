import * as Sharing from 'expo-sharing';
import * as SMS from 'expo-sms';
import { File, Paths } from 'expo-file-system';
import { Platform, Share } from 'react-native';

import { postcardShareText } from '@/postcard/share';

function asFileUri(uri: string): string {
  if (uri.startsWith('file://') || uri.startsWith('content://') || uri.startsWith('data:')) {
    return uri;
  }
  return `file://${uri}`;
}

async function copyPng(imageUri: string, filename: string): Promise<string> {
  const source = new File(asFileUri(imageUri));
  const destination = new File(Paths.cache, filename);
  if (destination.exists) {
    destination.delete();
  }
  await source.copy(destination);
  return destination.uri;
}

export async function sharePostcardDraft(input: {
  note: string;
  personName: string;
  frontUri: string;
  backUri: string;
}): Promise<'sms' | 'share' | 'none'> {
  const message = postcardShareText(input.note, input.personName);
  let front = asFileUri(input.frontUri);
  let back = asFileUri(input.backUri);
  try {
    front = await copyPng(input.frontUri, 'ducky-postcard-front.png');
    back = await copyPng(input.backUri, 'ducky-postcard-back.png');
  } catch {
    front = asFileUri(input.frontUri);
    back = asFileUri(input.backUri);
  }
  const attachments = [
    { uri: front, mimeType: 'image/png', filename: 'ducky-postcard-front.png' },
    { uri: back, mimeType: 'image/png', filename: 'ducky-postcard-back.png' },
  ];
  if (Platform.OS !== 'web') {
    try {
      if (await SMS.isAvailableAsync()) {
        await SMS.sendSMSAsync([], message, { attachments });
        return 'sms';
      }
    } catch {
      // Fall through to the share sheet with both PNG files.
    }
  }
  try {
    await Share.share({
      message,
      url: front,
    });
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(back, {
        mimeType: 'image/png',
        dialogTitle: message,
        UTI: 'public.png',
      });
    }
    return 'share';
  } catch {
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(front, {
        mimeType: 'image/png',
        dialogTitle: message,
        UTI: 'public.png',
      });
      return 'share';
    }
  }
  return 'none';
}
