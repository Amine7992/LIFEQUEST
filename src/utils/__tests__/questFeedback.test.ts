import { haptics } from '@/services/haptics';
import { celebrateCompletion, playCompletionHaptics } from '../questFeedback';
import { useCelebrationStore } from '@/store/celebrationStore';
import type { CompletionResult } from '@/store/questStore';

jest.mock('@/services/haptics', () => ({
  haptics: {
    success: jest.fn(),
    levelUp: jest.fn(),
    select: jest.fn(),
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
    level: 1,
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

describe('celebrateCompletion', () => {
  beforeEach(() => {
    useCelebrationStore.setState({ queue: [], current: null });
  });

  it('queues nothing beyond haptics for an ordinary completion', () => {
    celebrateCompletion(result());
    expect(useCelebrationStore.getState().current).toBeNull();
  });

  it('queues a level-up celebration with the new level', () => {
    celebrateCompletion(result({ leveledUp: true, level: 4 }));
    expect(useCelebrationStore.getState().current).toMatchObject({
      type: 'level-up',
      level: 4,
    });
  });

  it('queues an achievement celebration for each newly unlocked achievement', () => {
    const achievement = {
      id: 'x',
      title: 'X',
      description: 'desc',
      icon: 'star' as const,
      metric: 'gold' as const,
      goal: 1,
    };
    celebrateCompletion(result({ unlocked: [achievement] }));
    expect(useCelebrationStore.getState().current).toMatchObject({
      type: 'achievement',
      achievement,
    });
  });

  it('queues both a level-up and achievement celebration when both happen at once', () => {
    const achievement = {
      id: 'x',
      title: 'X',
      description: 'desc',
      icon: 'star' as const,
      metric: 'gold' as const,
      goal: 1,
    };
    celebrateCompletion(result({ leveledUp: true, level: 5, unlocked: [achievement] }));

    const state = useCelebrationStore.getState();
    expect(state.current).toMatchObject({ type: 'level-up', level: 5 });
    expect(state.queue).toHaveLength(1);
    expect(state.queue[0]).toMatchObject({ type: 'achievement', achievement });
  });
});
