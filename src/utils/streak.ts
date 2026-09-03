import { isPreviousWeek, isSameDay, isSameWeek, isYesterday } from './date';
import type { QuestFrequency } from '@/models';

/** Given a quest's previous completion timestamp, returns the streak count after
 * completing it again "now", and whether it was already completed for its current
 * period (today for daily quests, this week for weekly, ever for one-time). */
export function computeNextStreak(
  lastCompletedAt: string | null,
  previousStreak: number,
  frequency: QuestFrequency,
  now: Date = new Date()
): { streak: number; alreadyCompletedToday: boolean } {
  if (!lastCompletedAt) {
    return { streak: 1, alreadyCompletedToday: false };
  }

  const last = new Date(lastCompletedAt);

  if (frequency === 'oneTime') {
    return { streak: previousStreak, alreadyCompletedToday: true };
  }

  if (frequency === 'weekly') {
    if (isSameWeek(last, now)) {
      return { streak: previousStreak, alreadyCompletedToday: true };
    }
    if (isPreviousWeek(last, now)) {
      return { streak: previousStreak + 1, alreadyCompletedToday: false };
    }
    return { streak: 1, alreadyCompletedToday: false };
  }

  if (isSameDay(last, now)) {
    return { streak: previousStreak, alreadyCompletedToday: true };
  }

  if (isYesterday(last, now)) {
    return { streak: previousStreak + 1, alreadyCompletedToday: false };
  }

  return { streak: 1, alreadyCompletedToday: false };
}
