import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { zustandAsyncStorage } from '@/services/storage';
import {
  cancelReminder,
  getNotificationPermissionStatus,
  requestNotificationPermission,
  scheduleDailyReminder,
  type NotificationPermissionStatus,
} from '@/services/notifications';

export const DEFAULT_REMINDER_HOUR = 19;
export const DEFAULT_REMINDER_MINUTE = 0;

const REMINDER_CONTENT = {
  title: "Don't lose your streak!",
  body: 'You still have quests waiting today. Jump back into LIFEQUEST.',
};

async function applyReminder(
  hour: number,
  minute: number,
  previousId: string | null
): Promise<string> {
  await cancelReminder(previousId);
  return scheduleDailyReminder(hour, minute, REMINDER_CONTENT);
}

// setReminderTime / setRemindersEnabled / syncReminder can all be triggered in quick
// succession (e.g. tapping two time presets before the first finishes). Each reads
// reminderNotificationId then does two awaited OS calls before writing it back, so
// without serializing them, two calls can race: both read the same "previous" id,
// and whichever finishes last clobbers the store's id while the other's freshly
// scheduled notification is orphaned — silently duplicated forever, uncancellable
// from the UI. Routing every reminder mutation through this queue makes them run
// strictly one at a time, so each one always sees the real latest id.
let reminderQueue: Promise<unknown> = Promise.resolve();
function withReminderQueue<T>(task: () => Promise<T>): Promise<T> {
  const run = reminderQueue.then(task, task);
  reminderQueue = run.then(
    () => undefined,
    () => undefined
  );
  return run;
}

interface SettingsState {
  remindersEnabled: boolean;
  reminderHour: number;
  reminderMinute: number;
  reminderNotificationId: string | null;
  permissionStatus: NotificationPermissionStatus;
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  setReminderTime: (hour: number, minute: number) => Promise<void>;
  setRemindersEnabled: (enabled: boolean) => Promise<void>;
  /** Reconciles OS permission + scheduled state with stored settings. Safe to call on every app start. */
  syncReminder: () => Promise<void>;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      remindersEnabled: true,
      reminderHour: DEFAULT_REMINDER_HOUR,
      reminderMinute: DEFAULT_REMINDER_MINUTE,
      reminderNotificationId: null,
      permissionStatus: 'unknown',
      hasHydrated: false,
      setHasHydrated: (value) => set({ hasHydrated: value }),

      setReminderTime: (hour, minute) =>
        withReminderQueue(async () => {
          set({ reminderHour: hour, reminderMinute: minute });
          if (get().remindersEnabled && get().permissionStatus === 'granted') {
            const id = await applyReminder(hour, minute, get().reminderNotificationId);
            set({ reminderNotificationId: id });
          }
        }),

      setRemindersEnabled: (enabled) =>
        withReminderQueue(async () => {
          set({ remindersEnabled: enabled });

          if (!enabled) {
            await cancelReminder(get().reminderNotificationId);
            set({ reminderNotificationId: null });
            return;
          }

          let status = get().permissionStatus;
          if (status !== 'granted') {
            status = await requestNotificationPermission();
            set({ permissionStatus: status });
          }
          if (status !== 'granted') return;

          const id = await applyReminder(
            get().reminderHour,
            get().reminderMinute,
            get().reminderNotificationId
          );
          set({ reminderNotificationId: id });
        }),

      syncReminder: () =>
        withReminderQueue(async () => {
          let status = await getNotificationPermissionStatus();

          // Only auto-prompt when permission has genuinely never been decided, and
          // only because reminders are on by default — never re-prompt after a denial.
          if (get().remindersEnabled && status === 'unknown') {
            status = await requestNotificationPermission();
          }
          set({ permissionStatus: status });

          if (!get().remindersEnabled || status !== 'granted') return;

          const id = await applyReminder(
            get().reminderHour,
            get().reminderMinute,
            get().reminderNotificationId
          );
          set({ reminderNotificationId: id });
        }),
    }),
    {
      name: 'lifequest.settings',
      version: 1,
      storage: createJSONStorage(() => zustandAsyncStorage),
      // Always mark hydration complete, even on failure, so the app never gets
      // stuck showing a loading state if AsyncStorage is corrupted or unavailable.
      onRehydrateStorage: () => () => useSettingsStore.getState().setHasHydrated(true),
    }
  )
);
