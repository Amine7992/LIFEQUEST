import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button, Chip, ScreenBackground, TextField } from '@/components/ui';
import { colors, spacing, typography } from '@/theme';
import { useQuestStore } from '@/store/questStore';
import { CATEGORY_META } from '@/constants/categories';
import { DIFFICULTY_META, type Difficulty } from '@/constants/difficulty';
import { haptics } from '@/services/haptics';
import type { QuestCategory, QuestFrequency } from '@/models';

const FREQUENCIES: { value: QuestFrequency; label: string }[] = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'oneTime', label: 'One-time' },
];

function closestDifficulty(xpReward: number): Difficulty {
  const entries = Object.entries(DIFFICULTY_META) as [Difficulty, { xp: number }][];
  return entries.reduce<Difficulty>((best, [key, meta]) => {
    const bestDiff = Math.abs(DIFFICULTY_META[best].xp - xpReward);
    const diff = Math.abs(meta.xp - xpReward);
    return diff < bestDiff ? key : best;
  }, 'easy');
}

export default function NewQuestScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const addQuest = useQuestStore((state) => state.addQuest);
  const editQuest = useQuestStore((state) => state.editQuest);
  const existingQuest = id ? useQuestStore.getState().quests.find((q) => q.id === id) : undefined;

  const [title, setTitle] = useState(existingQuest?.title ?? '');
  const [description, setDescription] = useState(existingQuest?.description ?? '');
  const [category, setCategory] = useState<QuestCategory>(existingQuest?.category ?? 'productivity');
  const [frequency, setFrequency] = useState<QuestFrequency>(existingQuest?.frequency ?? 'daily');
  const [difficulty, setDifficulty] = useState<Difficulty>(
    existingQuest ? closestDifficulty(existingQuest.xpReward) : 'easy'
  );

  const canSave = title.trim().length > 0;

  const handleSave = () => {
    if (!canSave) return;
    const reward = DIFFICULTY_META[difficulty];
    const input = {
      title: title.trim(),
      description: description.trim() || undefined,
      category,
      frequency,
      xpReward: reward.xp,
      goldReward: reward.gold,
    };
    if (existingQuest) {
      editQuest(existingQuest.id, input);
    } else {
      addQuest(input);
    }
    haptics.success();
    router.back();
  };

  return (
    <ScreenBackground>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>{existingQuest ? 'Edit Quest' : 'New Quest'}</Text>
          <Pressable hitSlop={8} onPress={() => router.back()}>
            <Ionicons name="close" size={24} color={colors.textSecondary} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <TextField
            label="Title"
            placeholder="e.g. Run 5km"
            value={title}
            onChangeText={setTitle}
            autoFocus
          />
          <TextField
            label="Description (optional)"
            placeholder="Add extra detail"
            value={description}
            onChangeText={setDescription}
            multiline
          />

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Category</Text>
            <View style={styles.chipRow}>
              {(Object.keys(CATEGORY_META) as QuestCategory[]).map((key) => (
                <Chip
                  key={key}
                  label={CATEGORY_META[key].label}
                  color={CATEGORY_META[key].color}
                  selected={category === key}
                  onPress={() => setCategory(key)}
                />
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Frequency</Text>
            <View style={styles.chipRow}>
              {FREQUENCIES.map((freq) => (
                <Chip
                  key={freq.value}
                  label={freq.label}
                  selected={frequency === freq.value}
                  onPress={() => setFrequency(freq.value)}
                />
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Difficulty</Text>
            <View style={styles.chipRow}>
              {(Object.keys(DIFFICULTY_META) as Difficulty[]).map((key) => (
                <Chip
                  key={key}
                  label={`${DIFFICULTY_META[key].label} · +${DIFFICULTY_META[key].xp} XP · +${DIFFICULTY_META[key].gold} gold`}
                  selected={difficulty === key}
                  onPress={() => setDifficulty(key)}
                />
              ))}
            </View>
          </View>

          <Button
            label={existingQuest ? 'Save Changes' : 'Create Quest'}
            onPress={handleSave}
            disabled={!canSave}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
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
  content: {
    gap: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  section: {
    gap: spacing.sm,
  },
  sectionLabel: {
    ...typography.label,
    color: colors.textSecondary,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
