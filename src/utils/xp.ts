const BASE_XP = 100;
const GROWTH = 1.35;

/** Total cumulative XP required to reach the start of `level` (level 1 = 0 XP). */
export function xpRequiredForLevel(level: number): number {
  if (level <= 1) return 0;
  return Math.round(BASE_XP * Math.pow(level - 1, GROWTH));
}

export interface LevelProgress {
  level: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
  progressRatio: number;
}

export function getLevelProgress(totalXp: number): LevelProgress {
  let level = 1;
  while (totalXp >= xpRequiredForLevel(level + 1)) {
    level += 1;
  }

  const currentFloor = xpRequiredForLevel(level);
  const nextFloor = xpRequiredForLevel(level + 1);
  const xpIntoLevel = totalXp - currentFloor;
  const xpForNextLevel = nextFloor - currentFloor;

  return {
    level,
    xpIntoLevel,
    xpForNextLevel,
    progressRatio: xpForNextLevel > 0 ? xpIntoLevel / xpForNextLevel : 0,
  };
}
