import { Alert, Platform } from 'react-native';

/**
 * Alert.alert is a no-op on web (react-native-web doesn't implement it), so a
 * destructive action gated behind it would silently never fire there. This
 * falls back to window.confirm on web and uses the native Alert everywhere else.
 */
export function confirmAction(
  title: string,
  message: string,
  confirmLabel: string
): Promise<boolean> {
  if (Platform.OS === 'web') {
    return Promise.resolve(
      typeof window !== 'undefined' ? window.confirm(`${title}\n\n${message}`) : false
    );
  }

  return new Promise((resolve) => {
    Alert.alert(title, message, [
      { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
      { text: confirmLabel, style: 'destructive', onPress: () => resolve(true) },
    ]);
  });
}
