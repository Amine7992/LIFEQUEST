import { useEffect } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { router } from 'expo-router';
import * as Linking from 'expo-linking';
import { Ionicons } from '@expo/vector-icons';
import { Button, Chip, GlassCard, LoadingState, ScreenBackground } from '@/components/ui';
import { colors, spacing, typography } from '@/theme';
import { useSettingsStore } from '@/store/settingsStore';
import { useHeroStore } from '@/store/heroStore';
import { useQuestStore } from '@/store/questStore';
import { useAchievementStore } from '@/store/achievementStore';
import { haptics } from '@/services/haptics';
import { confirmAction } from '@/services/confirm';
import { useAppReady } from '@/hooks/useAppReady';

const TIME_PRESETS = [
  { label: 'Morning · 8:00', hour: 8, minute: 0 },
  { label: 'Midday · 13:00', hour: 13, minute: 0 },
  { label: 'Evening · 19:00', hour: 19, minute: 0 },
  { label: 'Night · 21:00', hour: 21, minute: 0 },
];

function formatTime(hour: number, minute: number): string {
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

export default function SettingsScreen() {
  const {
    remindersEnabled,
    reminderHour,
    reminderMinute,
    permissionStatus,
    hasHydrated,
    setRemindersEnabled,
    setReminderTime,
    syncReminder,
  } = useSettingsStore();
  const appReady = useAppReady();

  useEffect(() => {
    // Wait for hydration — syncing against still-default in-memory settings could
    // schedule a reminder that doesn't match what the user actually saved.
    if (!hasHydrated) return;
    syncReminder().catch(() => {});
  }, [hasHydrated, syncReminder]);

  if (!appReady) {
    return (
      <ScreenBackground>
        <LoadingState />
      </ScreenBackground>
    );
  }

  const permissionDenied = remindersEnabled && permissionStatus === 'denied';

  const handleResetProgress = async () => {
    haptics.warning();
    const confirmed = await confirmAction(
      'Reset all progress?',
      'Your hero, quests, and achievements will be permanently reset to their starting state. This cannot be undone.',
      'Reset'
    );
    if (!confirmed) return;
    useHeroStore.getState().resetHero();
    useQuestStore.getState().resetQuests();
    useAchievementStore.getState().resetAchievements();
  };

  return (
    <ScreenBackground>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Settings</Text>
        <Pressable
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Close"
          onPress={() => router.back()}
        >
          <Ionicons name="close" size={24} color={colors.textSecondary} />
        </Pressable>
      </View>

      <GlassCard style={styles.section}>
        <View style={styles.row}>
          <View style={styles.rowText}>
            <Text style={styles.rowTitle}>Daily reminders</Text>
            <Text style={styles.rowSubtitle}>
              Get a nudge if you haven&apos;t completed a quest yet today.
            </Text>
          </View>
          <Switch
            value={remindersEnabled}
            accessibilityLabel="Daily reminders"
            onValueChange={(value) => {
              haptics.select();
              setRemindersEnabled(value).catch(() => {});
            }}
            trackColor={{ false: colors.glass, true: colors.primary }}
            thumbColor={colors.textPrimary}
          />
        </View>

        {permissionDenied ? (
          <View style={styles.warningBlock}>
            <Text style={styles.warning}>
              Notifications are disabled for LIFEQUEST in your device settings, so reminders
              won&apos;t appear.
            </Text>
            <Button
              label="Open system settings"
              variant="ghost"
              onPress={() => {
                haptics.select();
                Linking.openSettings().catch(() => {});
              }}
            />
          </View>
        ) : null}

        {remindersEnabled ? (
          <View style={styles.timeSection}>
            <Text style={styles.rowSubtitle}>
              Reminder time: {formatTime(reminderHour, reminderMinute)}
            </Text>
            <View style={styles.chipRow}>
              {TIME_PRESETS.map((preset) => (
                <Chip
                  key={preset.label}
                  label={preset.label}
                  selected={reminderHour === preset.hour && reminderMinute === preset.minute}
                  onPress={() => {
                    haptics.select();
                    setReminderTime(preset.hour, preset.minute).catch(() => {});
                  }}
                />
              ))}
            </View>
          </View>
        ) : null}
      </GlassCard>

      <GlassCard style={styles.section}>
        <View style={styles.rowText}>
          <Text style={styles.rowTitle}>Reset progress</Text>
          <Text style={styles.rowSubtitle}>
            Permanently reset your hero, quests, and achievements to a fresh start.
          </Text>
        </View>
        <Button label="Reset all progress" variant="danger" onPress={handleResetProgress} />
      </GlassCard>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  headerTitle: {
    ...typography.h2,
    color: colors.textPrimary,
  },
  section: {
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    ...typography.bodyRegular,
    color: colors.textPrimary,
  },
  rowSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  warningBlock: {
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
  warning: {
    ...typography.tiny,
    color: colors.warning,
  },
  timeSection: {
    gap: spacing.sm,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
