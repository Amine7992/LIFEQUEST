import { create } from 'zustand';
import type { Achievement } from '@/models';

export type CelebrationInput =
  | { type: 'level-up'; level: number }
  | { type: 'achievement'; achievement: Achievement };

export type CelebrationEvent = CelebrationInput & { id: string };

interface CelebrationState {
  queue: CelebrationEvent[];
  current: CelebrationEvent | null;
  push: (event: CelebrationInput) => void;
  dismissCurrent: () => void;
}

let nextId = 0;

/**
 * A transient, non-persisted queue of "big moment" celebrations (level-up,
 * achievement unlocked) shown as an overlay from wherever a completion
 * happens. Only one shows at a time; the rest wait their turn.
 */
export const useCelebrationStore = create<CelebrationState>()((set, get) => ({
  queue: [],
  current: null,
  push: (event) => {
    nextId += 1;
    const withId: CelebrationEvent = { ...event, id: String(nextId) };
    if (get().current === null) {
      set({ current: withId });
    } else {
      set((state) => ({ queue: [...state.queue, withId] }));
    }
  },
  dismissCurrent: () => {
    const [next, ...rest] = get().queue;
    set({ current: next ?? null, queue: rest });
  },
}));
