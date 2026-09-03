const mockCancelReminder = jest.fn();
const mockGetNotificationPermissionStatus = jest.fn();
const mockRequestNotificationPermission = jest.fn();
const mockScheduleDailyReminder = jest.fn();

jest.mock('@/services/notifications', () => ({
  cancelReminder: (...args: unknown[]) => mockCancelReminder(...args),
  getNotificationPermissionStatus: (...args: unknown[]) =>
    mockGetNotificationPermissionStatus(...args),
  requestNotificationPermission: (...args: unknown[]) =>
    mockRequestNotificationPermission(...args),
  scheduleDailyReminder: (...args: unknown[]) => mockScheduleDailyReminder(...args),
}));

// eslint-disable-next-line import/first -- jest.mock above must run before this import
import { useSettingsStore, DEFAULT_REMINDER_HOUR, DEFAULT_REMINDER_MINUTE } from '../settingsStore';

beforeEach(() => {
  jest.clearAllMocks();
  mockCancelReminder.mockResolvedValue(undefined);
  mockScheduleDailyReminder.mockResolvedValue('notif-1');
  useSettingsStore.setState({
    remindersEnabled: true,
    reminderHour: DEFAULT_REMINDER_HOUR,
    reminderMinute: DEFAULT_REMINDER_MINUTE,
    reminderNotificationId: null,
    permissionStatus: 'unknown',
  });
});

describe('setRemindersEnabled', () => {
  it('cancels the reminder and clears the id when turned off', async () => {
    useSettingsStore.setState({ reminderNotificationId: 'notif-old' });

    await useSettingsStore.getState().setRemindersEnabled(false);

    expect(mockCancelReminder).toHaveBeenCalledWith('notif-old');
    expect(useSettingsStore.getState().remindersEnabled).toBe(false);
    expect(useSettingsStore.getState().reminderNotificationId).toBeNull();
    expect(mockRequestNotificationPermission).not.toHaveBeenCalled();
  });

  it('schedules immediately when already granted, without re-requesting permission', async () => {
    useSettingsStore.setState({ permissionStatus: 'granted' });

    await useSettingsStore.getState().setRemindersEnabled(true);

    expect(mockRequestNotificationPermission).not.toHaveBeenCalled();
    expect(mockScheduleDailyReminder).toHaveBeenCalledWith(
      DEFAULT_REMINDER_HOUR,
      DEFAULT_REMINDER_MINUTE,
      expect.any(Object)
    );
    expect(useSettingsStore.getState().reminderNotificationId).toBe('notif-1');
  });

  it('requests permission when not yet granted, and schedules if the user allows it', async () => {
    mockRequestNotificationPermission.mockResolvedValue('granted');

    await useSettingsStore.getState().setRemindersEnabled(true);

    expect(mockRequestNotificationPermission).toHaveBeenCalledTimes(1);
    expect(mockScheduleDailyReminder).toHaveBeenCalled();
    expect(useSettingsStore.getState().permissionStatus).toBe('granted');
  });

  it('does not schedule, and does not throw, if the user denies permission', async () => {
    mockRequestNotificationPermission.mockResolvedValue('denied');

    await expect(useSettingsStore.getState().setRemindersEnabled(true)).resolves.toBeUndefined();

    expect(mockScheduleDailyReminder).not.toHaveBeenCalled();
    expect(useSettingsStore.getState().permissionStatus).toBe('denied');
    expect(useSettingsStore.getState().remindersEnabled).toBe(true);
  });
});

describe('setReminderTime', () => {
  it('always stores the new time, even if not currently scheduled', async () => {
    useSettingsStore.setState({ permissionStatus: 'denied' });

    await useSettingsStore.getState().setReminderTime(9, 15);

    expect(useSettingsStore.getState().reminderHour).toBe(9);
    expect(useSettingsStore.getState().reminderMinute).toBe(15);
    expect(mockScheduleDailyReminder).not.toHaveBeenCalled();
  });

  it('reschedules when reminders are enabled and permission is granted', async () => {
    useSettingsStore.setState({ permissionStatus: 'granted', reminderNotificationId: 'old' });

    await useSettingsStore.getState().setReminderTime(9, 15);

    expect(mockCancelReminder).toHaveBeenCalledWith('old');
    expect(mockScheduleDailyReminder).toHaveBeenCalledWith(9, 15, expect.any(Object));
  });
});

describe('reminder mutations are serialized', () => {
  it('resolves overlapping setReminderTime calls in order, without losing a scheduled notification', async () => {
    useSettingsStore.setState({ permissionStatus: 'granted', reminderNotificationId: null });
    mockScheduleDailyReminder.mockResolvedValueOnce('notif-A').mockResolvedValueOnce('notif-B');

    // Two calls fired back-to-back, neither awaited before the next starts —
    // simulates a user tapping two different time presets in quick succession.
    const first = useSettingsStore.getState().setReminderTime(8, 0);
    const second = useSettingsStore.getState().setReminderTime(19, 0);
    await Promise.all([first, second]);

    // The second call must cancel the id the first call actually scheduled — not a
    // stale id read before the first call finished — otherwise notif-A leaks as an
    // uncancellable, permanently duplicated daily reminder.
    expect(mockCancelReminder).toHaveBeenNthCalledWith(1, null);
    expect(mockCancelReminder).toHaveBeenNthCalledWith(2, 'notif-A');
    expect(useSettingsStore.getState().reminderNotificationId).toBe('notif-B');
  });

  it('does not jam the queue if one queued operation fails', async () => {
    useSettingsStore.setState({ permissionStatus: 'granted', reminderNotificationId: null });
    mockScheduleDailyReminder
      .mockRejectedValueOnce(new Error('scheduling failed'))
      .mockResolvedValueOnce('notif-B');

    const first = useSettingsStore.getState().setReminderTime(8, 0);
    const second = useSettingsStore.getState().setReminderTime(19, 0);

    await expect(first).rejects.toThrow('scheduling failed');
    await expect(second).resolves.toBeUndefined();
    expect(useSettingsStore.getState().reminderNotificationId).toBe('notif-B');
  });
});

describe('syncReminder', () => {
  it('auto-prompts for permission only when status is genuinely unknown and reminders are on', async () => {
    mockGetNotificationPermissionStatus.mockResolvedValue('unknown');
    mockRequestNotificationPermission.mockResolvedValue('granted');

    await useSettingsStore.getState().syncReminder();

    expect(mockRequestNotificationPermission).toHaveBeenCalledTimes(1);
    expect(mockScheduleDailyReminder).toHaveBeenCalled();
  });

  it('never re-prompts once permission has been explicitly denied', async () => {
    mockGetNotificationPermissionStatus.mockResolvedValue('denied');

    await useSettingsStore.getState().syncReminder();

    expect(mockRequestNotificationPermission).not.toHaveBeenCalled();
    expect(mockScheduleDailyReminder).not.toHaveBeenCalled();
    expect(useSettingsStore.getState().permissionStatus).toBe('denied');
  });

  it('does nothing when reminders are disabled, regardless of permission status', async () => {
    useSettingsStore.setState({ remindersEnabled: false });
    mockGetNotificationPermissionStatus.mockResolvedValue('unknown');

    await useSettingsStore.getState().syncReminder();

    expect(mockRequestNotificationPermission).not.toHaveBeenCalled();
    expect(mockScheduleDailyReminder).not.toHaveBeenCalled();
  });
});
