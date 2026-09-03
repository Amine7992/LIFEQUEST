const mockGetPermissionsAsync = jest.fn();
const mockRequestPermissionsAsync = jest.fn();
const mockScheduleNotificationAsync = jest.fn();
const mockCancelScheduledNotificationAsync = jest.fn();
const mockSetNotificationChannelAsync = jest.fn();
const mockGetLastNotificationResponseAsync = jest.fn();
const mockAddNotificationResponseReceivedListener = jest.fn();

jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  getPermissionsAsync: (...args: unknown[]) => mockGetPermissionsAsync(...args),
  requestPermissionsAsync: (...args: unknown[]) => mockRequestPermissionsAsync(...args),
  scheduleNotificationAsync: (...args: unknown[]) => mockScheduleNotificationAsync(...args),
  cancelScheduledNotificationAsync: (...args: unknown[]) =>
    mockCancelScheduledNotificationAsync(...args),
  setNotificationChannelAsync: (...args: unknown[]) => mockSetNotificationChannelAsync(...args),
  getLastNotificationResponseAsync: (...args: unknown[]) =>
    mockGetLastNotificationResponseAsync(...args),
  addNotificationResponseReceivedListener: (...args: unknown[]) =>
    mockAddNotificationResponseReceivedListener(...args),
  AndroidImportance: { DEFAULT: 3 },
  SchedulableTriggerInputTypes: { DAILY: 'daily' },
}));

// eslint-disable-next-line import/first -- jest.mock above must run before this import
import {
  addNotificationResponseListener,
  cancelReminder,
  getNotificationPermissionStatus,
  requestNotificationPermission,
  scheduleDailyReminder,
  wasLaunchedByNotification,
} from '../notifications';

beforeEach(() => {
  jest.clearAllMocks();
});

describe('getNotificationPermissionStatus', () => {
  it('maps a granted status', async () => {
    mockGetPermissionsAsync.mockResolvedValue({ status: 'granted' });
    expect(await getNotificationPermissionStatus()).toBe('granted');
  });

  it('maps a denied status', async () => {
    mockGetPermissionsAsync.mockResolvedValue({ status: 'denied' });
    expect(await getNotificationPermissionStatus()).toBe('denied');
  });

  it('maps undetermined (or anything else) to unknown', async () => {
    mockGetPermissionsAsync.mockResolvedValue({ status: 'undetermined' });
    expect(await getNotificationPermissionStatus()).toBe('unknown');
  });
});

describe('requestNotificationPermission', () => {
  it('maps the request response the same way', async () => {
    mockRequestPermissionsAsync.mockResolvedValue({ status: 'granted' });
    expect(await requestNotificationPermission()).toBe('granted');
  });
});

describe('scheduleDailyReminder', () => {
  it('schedules with the given time and content', async () => {
    mockScheduleNotificationAsync.mockResolvedValue('notif-1');
    const id = await scheduleDailyReminder(19, 30, { title: 'T', body: 'B' });

    expect(id).toBe('notif-1');
    expect(mockScheduleNotificationAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        content: { title: 'T', body: 'B' },
        trigger: expect.objectContaining({ type: 'daily', hour: 19, minute: 30 }),
      })
    );
  });
});

describe('cancelReminder', () => {
  it('does nothing for a null id', async () => {
    await cancelReminder(null);
    expect(mockCancelScheduledNotificationAsync).not.toHaveBeenCalled();
  });

  it('cancels a given id and swallows errors', async () => {
    mockCancelScheduledNotificationAsync.mockRejectedValue(new Error('nope'));
    await expect(cancelReminder('id-1')).resolves.toBeUndefined();
    expect(mockCancelScheduledNotificationAsync).toHaveBeenCalledWith('id-1');
  });
});

describe('wasLaunchedByNotification', () => {
  it('is true when there is a last notification response', async () => {
    mockGetLastNotificationResponseAsync.mockResolvedValue({ notification: {} });
    expect(await wasLaunchedByNotification()).toBe(true);
  });

  it('is false when there is none', async () => {
    mockGetLastNotificationResponseAsync.mockResolvedValue(null);
    expect(await wasLaunchedByNotification()).toBe(false);
  });
});

describe('addNotificationResponseListener', () => {
  it('registers a listener and returns a remove handle', () => {
    const remove = jest.fn();
    mockAddNotificationResponseReceivedListener.mockReturnValue({ remove });

    const onResponse = jest.fn();
    const subscription = addNotificationResponseListener(onResponse);
    expect(mockAddNotificationResponseReceivedListener).toHaveBeenCalled();

    subscription.remove();
    expect(remove).toHaveBeenCalled();
  });
});
