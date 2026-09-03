import { getLevelProgress, xpRequiredForLevel } from '../xp';

describe('xpRequiredForLevel', () => {
  it('requires 0 XP for level 1 and below', () => {
    expect(xpRequiredForLevel(1)).toBe(0);
    expect(xpRequiredForLevel(0)).toBe(0);
    expect(xpRequiredForLevel(-5)).toBe(0);
  });

  it('matches the known XP curve for the first few levels', () => {
    expect(xpRequiredForLevel(2)).toBe(100);
    expect(xpRequiredForLevel(3)).toBe(255);
    expect(xpRequiredForLevel(4)).toBe(441);
  });

  it('is strictly increasing as level increases', () => {
    for (let level = 1; level < 30; level += 1) {
      expect(xpRequiredForLevel(level + 1)).toBeGreaterThan(xpRequiredForLevel(level));
    }
  });
});

describe('getLevelProgress', () => {
  it('starts at level 1 with 0 XP', () => {
    const progress = getLevelProgress(0);
    expect(progress.level).toBe(1);
    expect(progress.xpIntoLevel).toBe(0);
    expect(progress.xpForNextLevel).toBe(100);
    expect(progress.progressRatio).toBe(0);
  });

  it('stays at level 1 just below the level-2 threshold', () => {
    expect(getLevelProgress(99).level).toBe(1);
  });

  it('advances to level 2 exactly at the threshold', () => {
    const progress = getLevelProgress(100);
    expect(progress.level).toBe(2);
    expect(progress.xpIntoLevel).toBe(0);
    expect(progress.xpForNextLevel).toBe(155);
  });

  it('reports partial progress into the current level', () => {
    const progress = getLevelProgress(150);
    expect(progress.level).toBe(2);
    expect(progress.xpIntoLevel).toBe(50);
    expect(progress.progressRatio).toBeCloseTo(50 / 155, 5);
  });

  it('never regresses level as XP grows, and keeps xpIntoLevel within bounds', () => {
    let previousLevel = 1;
    for (let xp = 0; xp <= 20000; xp += 137) {
      const progress = getLevelProgress(xp);
      expect(progress.level).toBeGreaterThanOrEqual(previousLevel);
      expect(progress.xpIntoLevel).toBeGreaterThanOrEqual(0);
      expect(progress.xpIntoLevel).toBeLessThan(progress.xpForNextLevel);
      previousLevel = progress.level;
    }
  });
});
