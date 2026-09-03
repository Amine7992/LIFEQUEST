import { computeNextStreak } from '../streak';

const REFERENCE = new Date('2026-09-03T12:00:00');

function daysAgo(n: number): Date {
  const d = new Date(REFERENCE);
  d.setDate(d.getDate() - n);
  return d;
}

describe('computeNextStreak', () => {
  it('starts a streak of 1 when there is no prior completion, regardless of frequency', () => {
    for (const frequency of ['daily', 'weekly', 'oneTime'] as const) {
      expect(computeNextStreak(null, 0, frequency, REFERENCE)).toEqual({
        streak: 1,
        alreadyCompletedToday: false,
      });
    }
  });

  describe('daily quests', () => {
    it('blocks a second completion on the same day', () => {
      const result = computeNextStreak(REFERENCE.toISOString(), 3, 'daily', REFERENCE);
      expect(result).toEqual({ streak: 3, alreadyCompletedToday: true });
    });

    it('extends the streak when completed the day before', () => {
      const result = computeNextStreak(daysAgo(1).toISOString(), 3, 'daily', REFERENCE);
      expect(result).toEqual({ streak: 4, alreadyCompletedToday: false });
    });

    it('resets the streak when a day is missed', () => {
      const result = computeNextStreak(daysAgo(2).toISOString(), 5, 'daily', REFERENCE);
      expect(result).toEqual({ streak: 1, alreadyCompletedToday: false });
    });
  });

  describe('weekly quests', () => {
    it('blocks a second completion in the same week', () => {
      const result = computeNextStreak(daysAgo(2).toISOString(), 2, 'weekly', REFERENCE);
      expect(result).toEqual({ streak: 2, alreadyCompletedToday: true });
    });

    it('extends the streak when completed in the immediately previous week', () => {
      const result = computeNextStreak(daysAgo(7).toISOString(), 2, 'weekly', REFERENCE);
      expect(result).toEqual({ streak: 3, alreadyCompletedToday: false });
    });

    it('resets the streak when a week is skipped', () => {
      const result = computeNextStreak(daysAgo(21).toISOString(), 4, 'weekly', REFERENCE);
      expect(result).toEqual({ streak: 1, alreadyCompletedToday: false });
    });
  });

  describe('one-time quests', () => {
    it('is always already completed once done, and never regains a streak', () => {
      const result = computeNextStreak(daysAgo(365).toISOString(), 1, 'oneTime', REFERENCE);
      expect(result).toEqual({ streak: 1, alreadyCompletedToday: true });
    });
  });
});
