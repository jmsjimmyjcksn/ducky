import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';

export async function readBackupFile(): Promise<string | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: ['application/json', 'text/json', 'text/plain'],
    copyToCacheDirectory: true,
    multiple: false,
  });
  if (result.canceled) {
    return null;
  }
  const asset = result.assets[0];
  if (!asset) {
    return null;
  }
  if (asset.file) {
    return await asset.file.text();
  }
  return await new File(asset.uri).text();
}
