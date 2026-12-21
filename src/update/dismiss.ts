import { File, Paths } from 'expo-file-system';

const FILE_NAME = 'ducktin-update-dismissed.txt';

function dismissFile(): File {
  return new File(Paths.document, FILE_NAME);
}

/** Last recommended version the user chose Later on. */
export async function readDismissedRecommended(): Promise<string | null> {
  try {
    if (process.env.EXPO_OS === 'web' && typeof localStorage !== 'undefined') {
      const value = localStorage.getItem(FILE_NAME);
      return value && value.trim() ? value.trim() : null;
    }
    const file = dismissFile();
    if (!file.exists) {
      return null;
    }
    const value = (await file.text()).trim();
    return value || null;
  } catch {
    return null;
  }
}

export async function writeDismissedRecommended(version: string): Promise<void> {
  try {
    if (process.env.EXPO_OS === 'web' && typeof localStorage !== 'undefined') {
      localStorage.setItem(FILE_NAME, version);
      return;
    }
    const file = dismissFile();
    if (!file.exists) {
      file.create();
    }
    file.write(version);
  } catch {
    // A failed local write should not block the pond.
  }
}
