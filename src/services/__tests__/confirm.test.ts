import { Alert, Platform } from 'react-native';
import { confirmAction } from '../confirm';

describe('confirmAction on native (iOS/Android)', () => {
  it('resolves true when the destructive button is pressed', async () => {
    jest.spyOn(Alert, 'alert').mockImplementation((_title, _message, buttons) => {
      buttons?.find((b) => b.style === 'destructive')?.onPress?.();
    });

    await expect(confirmAction('Title', 'Message', 'Delete')).resolves.toBe(true);
  });

  it('resolves false when cancel is pressed', async () => {
    jest.spyOn(Alert, 'alert').mockImplementation((_title, _message, buttons) => {
      buttons?.find((b) => b.style === 'cancel')?.onPress?.();
    });

    await expect(confirmAction('Title', 'Message', 'Delete')).resolves.toBe(false);
  });
});

describe('confirmAction on web', () => {
  const originalOS = Platform.OS;

  beforeEach(() => {
    Object.defineProperty(Platform, 'OS', { get: () => 'web', configurable: true });
  });

  afterEach(() => {
    Object.defineProperty(Platform, 'OS', { get: () => originalOS, configurable: true });
  });

  it('falls back to window.confirm since Alert.alert is a no-op on web', async () => {
    const confirmSpy = jest.fn().mockReturnValue(true);
    (globalThis as unknown as { window: { confirm: typeof confirmSpy } }).window = {
      confirm: confirmSpy,
    };

    await expect(confirmAction('Title', 'Message', 'Delete')).resolves.toBe(true);
    expect(confirmSpy).toHaveBeenCalled();
  });
});
