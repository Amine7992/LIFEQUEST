import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const ANDROID_CHANNEL_ID = 'daily-reminders';

export type NotificationPermissionStatus = 'unknown' | 'granted' | 'denied';

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

async function ensureAndroidChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
    name: 'Daily reminders',
    importance: Notifications.AndroidImportance.DEFAULT,
  });
}

function mapPermissionStatus(status: string): NotificationPermissionStatus {
  if (status === 'granted') return 'granted';
  if (status === 'denied') return 'denied';
  return 'unknown';
}

export async function getNotificationPermissionStatus(): Promise<NotificationPermissionStatus> {
  if (Platform.OS === 'web') return 'denied';
  const result = await Notifications.getPermissionsAsync();
  return mapPermissionStatus(result.status);
}

export async function requestNotificationPermission(): Promise<NotificationPermissionStatus> {
  if (Platform.OS === 'web') return 'denied';
  const result = await Notifications.requestPermissionsAsync();
  return mapPermissionStatus(result.status);
}

export interface ReminderContent {
  title: string;
  body: string;
}

export async function scheduleDailyReminder(
  hour: number,
  minute: number,
  content: ReminderContent
): Promise<string> {
  await ensureAndroidChannel();
  return Notifications.scheduleNotificationAsync({
    content,
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: Platform.OS === 'android' ? ANDROID_CHANNEL_ID : undefined,
    },
  });
}

export async function cancelReminder(notificationId: string | null): Promise<void> {
  if (!notificationId) return;
  await Notifications.cancelScheduledNotificationAsync(notificationId).catch(() => {});
}

/** True if the app was cold-started by the user tapping a notification. */
export async function wasLaunchedByNotification(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const response = await Notifications.getLastNotificationResponseAsync();
  return response !== null;
}

/** Fires when the user taps a notification while the app is running or backgrounded. */
export function addNotificationResponseListener(onResponse: () => void): { remove: () => void } {
  if (Platform.OS === 'web') return { remove: () => {} };
  const subscription = Notifications.addNotificationResponseReceivedListener(() => onResponse());
  return { remove: () => subscription.remove() };
}
