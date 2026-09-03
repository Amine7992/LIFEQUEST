import { haptics } from '@/services/haptics';
import { playCompletionHaptics } from '../questFeedback';
import type { CompletionResult } from '@/store/questStore';

jest.mock('@/services/haptics', () => ({
  haptics: {
    success: jest.fn(),
    levelUp: jest.fn(),
  },
}));

function result(overrides: Partial<CompletionResult> = {}): CompletionResult {
  return {
    awarded: true,
    xp: 10,
    gold: 1,
    streak: 1,
    unlocked: [],
    leveledUp: false,
    ...overrides,
  };
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe('playCompletionHaptics', () => {
  it('plays no haptic when the completion was not awarded', () => {
    playCompletionHaptics(result({ awarded: false }));
    expect(haptics.success).not.toHaveBeenCalled();
    expect(haptics.levelUp).not.toHaveBeenCalled();
  });

  it('plays success on an ordinary award', () => {
    playCompletionHaptics(result());
    expect(haptics.success).toHaveBeenCalledTimes(1);
    expect(haptics.levelUp).not.toHaveBeenCalled();
  });

  it('also plays levelUp when the completion leveled the hero up', () => {
    playCompletionHaptics(result({ leveledUp: true }));
    expect(haptics.success).toHaveBeenCalledTimes(1);
    expect(haptics.levelUp).toHaveBeenCalledTimes(1);
  });

  it('also plays levelUp when an achievement was unlocked', () => {
    playCompletionHaptics(
      result({
        unlocked: [{ id: 'x', title: 'X', description: '', icon: 'star', metric: 'gold', goal: 1 }],
      })
    );
    expect(haptics.levelUp).toHaveBeenCalledTimes(1);
  });
});
