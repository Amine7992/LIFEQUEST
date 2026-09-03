import AsyncStorage from '@react-native-async-storage/async-storage';
import { useHeroStore } from '../heroStore';

describe('useHeroStore hydration reliability', () => {
  it('still marks hasHydrated true even when AsyncStorage fails to read', async () => {
    jest.spyOn(AsyncStorage, 'getItem').mockRejectedValueOnce(new Error('storage unavailable'));
    useHeroStore.setState({ hasHydrated: false });

    await useHeroStore.persist.rehydrate();

    expect(useHeroStore.getState().hasHydrated).toBe(true);
  });
});

describe('useHeroStore', () => {
  beforeEach(() => {
    useHeroStore.setState({
      name: 'Adventurer',
      title: 'Novice',
      totalXp: 0,
      gold: 0,
      totalCompletions: 0,
      unlockedTitleIds: ['novice'],
    });
  });

  it('adds XP without letting it go negative', () => {
    useHeroStore.getState().addXp(50);
    expect(useHeroStore.getState().totalXp).toBe(50);
    useHeroStore.getState().addXp(-1000);
    expect(useHeroStore.getState().totalXp).toBe(0);
  });

  it('adds gold without letting it go negative', () => {
    useHeroStore.getState().addGold(10);
    expect(useHeroStore.getState().gold).toBe(10);
    useHeroStore.getState().addGold(-1000);
    expect(useHeroStore.getState().gold).toBe(0);
  });

  it('spends gold only when there is enough', () => {
    useHeroStore.getState().addGold(20);
    expect(useHeroStore.getState().spendGold(25)).toBe(false);
    expect(useHeroStore.getState().gold).toBe(20);
    expect(useHeroStore.getState().spendGold(20)).toBe(true);
    expect(useHeroStore.getState().gold).toBe(0);
  });

  it('increments completions', () => {
    useHeroStore.getState().incrementCompletions();
    useHeroStore.getState().incrementCompletions();
    expect(useHeroStore.getState().totalCompletions).toBe(2);
  });

  it('renames the hero', () => {
    useHeroStore.getState().setName('Nova');
    expect(useHeroStore.getState().name).toBe('Nova');
  });

  it('resets the hero back to starting defaults', () => {
    useHeroStore.getState().addXp(500);
    useHeroStore.getState().addGold(200);
    useHeroStore.getState().incrementCompletions();
    useHeroStore.getState().setName('Nova');
    useHeroStore.getState().unlockTitle('adventurer');

    useHeroStore.getState().resetHero();

    expect(useHeroStore.getState()).toMatchObject({
      name: 'Adventurer',
      title: 'Novice',
      totalXp: 0,
      gold: 0,
      totalCompletions: 0,
      unlockedTitleIds: ['novice'],
    });
  });

  describe('titles', () => {
    it('unlocks a title by spending gold, and fails when gold is short', () => {
      expect(useHeroStore.getState().unlockTitle('adventurer')).toBe(false);
      useHeroStore.getState().addGold(50);
      expect(useHeroStore.getState().unlockTitle('adventurer')).toBe(true);
      expect(useHeroStore.getState().gold).toBe(0);
      expect(useHeroStore.getState().unlockedTitleIds).toContain('adventurer');
    });

    it('does not charge gold again for an already-unlocked title', () => {
      useHeroStore.getState().addGold(50);
      useHeroStore.getState().unlockTitle('adventurer');
      expect(useHeroStore.getState().unlockTitle('adventurer')).toBe(true);
      expect(useHeroStore.getState().gold).toBe(0);
    });

    it('rejects an unknown title id', () => {
      expect(useHeroStore.getState().unlockTitle('nonexistent')).toBe(false);
    });

    it('only equips a title the hero has actually unlocked', () => {
      useHeroStore.getState().equipTitle('adventurer');
      expect(useHeroStore.getState().title).toBe('Novice');

      useHeroStore.getState().addGold(50);
      useHeroStore.getState().unlockTitle('adventurer');
      useHeroStore.getState().equipTitle('adventurer');
      expect(useHeroStore.getState().title).toBe('Adventurer');
    });
  });
});
