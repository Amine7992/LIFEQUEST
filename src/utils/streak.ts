import { isSameDay, isYesterday } from './date';

/** Given a quest's previous completion timestamp, returns the streak count after
 * completing it again "now", and whether it was already completed today. */
export function computeNextStreak(
  lastCompletedAt: string | null,
  previousStreak: number,
  now: Date = new Date()
): { streak: number; alreadyCompletedToday: boolean } {
  if (!lastCompletedAt) {
    return { streak: 1, alreadyCompletedToday: false };
  }

  const last = new Date(lastCompletedAt);

  if (isSameDay(last, now)) {
    return { streak: previousStreak, alreadyCompletedToday: true };
  }

  if (isYesterday(last, now)) {
    return { streak: previousStreak + 1, alreadyCompletedToday: false };
  }

  return { streak: 1, alreadyCompletedToday: false };
}
