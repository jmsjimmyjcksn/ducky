import * as Notifications from 'expo-notifications';

import type { DailyNote } from '@/notify/plan';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

const HOUR = 9;

export async function applyDailyNote(note: DailyNote | null): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!note) {
    return;
  }
  const current = await Notifications.getPermissionsAsync();
  const granted = current.granted || (await Notifications.requestPermissionsAsync()).granted;
  if (!granted) {
    return;
  }
  await Notifications.scheduleNotificationAsync({
    content: {
      title: note.title,
      body: note.body,
      data: { path: note.path },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: HOUR,
      minute: 0,
    },
  });
}
