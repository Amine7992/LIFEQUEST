import { Link, Stack } from 'expo-router';
import { StyleSheet, Text } from 'react-native';
import { ScreenBackground } from '@/components/ui';
import { colors, spacing, typography } from '@/theme';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Not Found' }} />
      <ScreenBackground style={styles.container}>
        <Text style={styles.title}>This quest doesn&apos;t exist.</Text>
        <Link href="/" style={styles.link}>
          Return to your world
        </Link>
      </ScreenBackground>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  title: {
    ...typography.h3,
    color: colors.textPrimary,
  },
  link: {
    ...typography.body,
    color: colors.secondary,
  },
});
