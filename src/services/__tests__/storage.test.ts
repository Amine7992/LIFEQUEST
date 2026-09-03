import AsyncStorage from '@react-native-async-storage/async-storage';
import { zustandAsyncStorage } from '../storage';

describe('zustandAsyncStorage', () => {
  it('passes through successful reads', async () => {
    await AsyncStorage.setItem('key', 'value');
    expect(await zustandAsyncStorage.getItem('key')).toBe('value');
  });

  it('returns null instead of throwing when a read fails', async () => {
    jest.spyOn(AsyncStorage, 'getItem').mockRejectedValueOnce(new Error('boom'));
    await expect(zustandAsyncStorage.getItem('key')).resolves.toBeNull();
  });

  it('does not throw when a write fails', async () => {
    jest.spyOn(AsyncStorage, 'setItem').mockRejectedValueOnce(new Error('disk full'));
    await expect(zustandAsyncStorage.setItem('key', 'value')).resolves.toBeUndefined();
  });

  it('does not throw when a remove fails', async () => {
    jest.spyOn(AsyncStorage, 'removeItem').mockRejectedValueOnce(new Error('boom'));
    await expect(zustandAsyncStorage.removeItem('key')).resolves.toBeUndefined();
  });
});
