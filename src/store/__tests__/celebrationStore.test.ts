import { useCelebrationStore } from '../celebrationStore';

describe('useCelebrationStore', () => {
  beforeEach(() => {
    useCelebrationStore.setState({ queue: [], current: null });
  });

  it('shows the first pushed event immediately when nothing is showing', () => {
    useCelebrationStore.getState().push({ type: 'level-up', level: 2 });
    const { current, queue } = useCelebrationStore.getState();
    expect(current).toMatchObject({ type: 'level-up', level: 2 });
    expect(queue).toEqual([]);
  });

  it('queues later events instead of replacing the one showing', () => {
    useCelebrationStore.getState().push({ type: 'level-up', level: 2 });
    useCelebrationStore.getState().push({ type: 'level-up', level: 3 });
    const { current, queue } = useCelebrationStore.getState();
    expect(current).toMatchObject({ level: 2 });
    expect(queue).toMatchObject([{ level: 3 }]);
  });

  it('advances to the next queued event in order on dismiss', () => {
    useCelebrationStore.getState().push({ type: 'level-up', level: 2 });
    useCelebrationStore.getState().push({ type: 'level-up', level: 3 });
    useCelebrationStore.getState().push({ type: 'level-up', level: 4 });

    useCelebrationStore.getState().dismissCurrent();
    expect(useCelebrationStore.getState().current).toMatchObject({ level: 3 });
    expect(useCelebrationStore.getState().queue).toMatchObject([{ level: 4 }]);

    useCelebrationStore.getState().dismissCurrent();
    expect(useCelebrationStore.getState().current).toMatchObject({ level: 4 });
    expect(useCelebrationStore.getState().queue).toEqual([]);
  });

  it('clears current once the queue is exhausted', () => {
    useCelebrationStore.getState().push({ type: 'level-up', level: 2 });
    useCelebrationStore.getState().dismissCurrent();
    expect(useCelebrationStore.getState().current).toBeNull();
    expect(useCelebrationStore.getState().queue).toEqual([]);
  });

  it('dismissing with nothing showing is a no-op', () => {
    useCelebrationStore.getState().dismissCurrent();
    expect(useCelebrationStore.getState().current).toBeNull();
    expect(useCelebrationStore.getState().queue).toEqual([]);
  });

  it('assigns a unique id to every event', () => {
    useCelebrationStore.getState().push({ type: 'level-up', level: 2 });
    useCelebrationStore.getState().push({ type: 'level-up', level: 3 });
    const { current, queue } = useCelebrationStore.getState();
    expect(current?.id).not.toEqual(queue[0]?.id);
  });
});
