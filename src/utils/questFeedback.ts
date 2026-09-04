import { haptics } from '@/services/haptics';
import { useCelebrationStore } from '@/store/celebrationStore';
import type { CompletionResult } from '@/store/questStore';

/** The haptic feedback a quest completion should always produce, wherever it happens. */
export function playCompletionHaptics(result: CompletionResult): void {
  if (result.awarded) {
    haptics.success();
  }
  if (result.leveledUp || result.unlocked.length > 0) {
    haptics.levelUp();
  }
}

/**
 * Full feedback for a quest completion, wherever it happens: haptics, plus
 * queuing any level-up / achievement-unlocked celebration overlays.
 */
export function celebrateCompletion(result: CompletionResult): void {
  playCompletionHaptics(result);
  if (result.leveledUp) {
    useCelebrationStore.getState().push({ type: 'level-up', level: result.level });
  }
  for (const achievement of result.unlocked) {
    useCelebrationStore.getState().push({ type: 'achievement', achievement });
  }
}
