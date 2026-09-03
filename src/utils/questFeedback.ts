import { haptics } from '@/services/haptics';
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
