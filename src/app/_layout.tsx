import { useEffect } from 'react';
import { router, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  useFonts as useOrbitron,
  Orbitron_500Medium,
  Orbitron_600SemiBold,
  Orbitron_700Bold,
  Orbitron_900Black,
} from '@expo-google-fonts/orbitron';
import {
  useFonts as useRajdhani,
  Rajdhani_400Regular,
  Rajdhani_500Medium,
  Rajdhani_600SemiBold,
  Rajdhani_700Bold,
} from '@expo-google-fonts/rajdhani';
import { colors } from '@/theme';
import { useSettingsStore } from '@/store/settingsStore';
import {
  addNotificationResponseListener,
  wasLaunchedByNotification,
} from '@/services/notifications';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { CelebrationOverlay } from '@/components/CelebrationOverlay';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [orbitronLoaded, orbitronError] = useOrbitron({
    Orbitron_500Medium,
    Orbitron_600SemiBold,
    Orbitron_700Bold,
    Orbitron_900Black,
  });
  const [rajdhaniLoaded, rajdhaniError] = useRajdhani({
    Rajdhani_400Regular,
    Rajdhani_500Medium,
    Rajdhani_600SemiBold,
    Rajdhani_700Bold,
  });

  // A failed font load must not block app startup forever — fall back to system fonts.
  const fontsReady =
    (orbitronLoaded || Boolean(orbitronError)) && (rajdhaniLoaded || Boolean(rajdhaniError));

  useEffect(() => {
    if (fontsReady) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsReady]);

  const settingsHydrated = useSettingsStore((state) => state.hasHydrated);

  useEffect(() => {
    // Wait for settingsStore's real persisted values (reminder time, enabled/disabled)
    // to load — syncing against still-default in-memory state could schedule a
    // reminder that doesn't match what the user actually saved.
    if (!fontsReady || !settingsHydrated) return;
    useSettingsStore
      .getState()
      .syncReminder()
      .catch(() => {});
  }, [fontsReady, settingsHydrated]);

  useEffect(() => {
    if (!fontsReady) return;

    wasLaunchedByNotification()
      .then((launched) => {
        if (launched) router.push('/quests');
      })
      .catch(() => {});

    const subscription = addNotificationResponseListener(() => {
      router.push('/quests');
    });
    return () => subscription.remove();
  }, [fontsReady]);

  if (!fontsReady) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <ErrorBoundary>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.background },
            }}
          >
            <Stack.Screen name="quest/new" options={{ presentation: 'modal' }} />
            <Stack.Screen name="settings" options={{ presentation: 'modal' }} />
          </Stack>
          <CelebrationOverlay />
        </ErrorBoundary>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
