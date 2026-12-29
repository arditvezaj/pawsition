import { HABITS, type Habit } from './habits.ts';
import { dailySize, parseDateKey } from './daily.ts';
import { generatePuzzle } from './generator.ts';
import data from './levels.json';
import type { Puzzle } from './puzzle.ts';
import { hashSeed } from './rng.ts';

export const levels = data as Puzzle[];

type Section<T> = T & { ids: number[] };

const idsWhere = (test: (p: Puzzle) => boolean) => levels.flatMap((p, i) => (test(p) ? [i + 1] : []));

/** Classic levels by size, then one section for each habit in the order they are introduced. */
export const classicSections: Section<{ size: number }>[] = [5, 6, 7, 8].map((size) => ({
  size,
  ids: idsWhere((p) => !p.habits && p.size === size),
}));
export const habitSections: Section<{ habit: Habit }>[] = HABITS.map((habit) => ({
  habit,
  ids: idsWhere((p) => p.habits?.[0] === habit),
}));

export type Entry = { title: string; puzzle: Puzzle; next: string | null };

/** Finds or makes the puzzle for an id: "1" to "40", "daily-<date>" or "surprise-<number>". */
export function findEntry(id: string): Entry | null {
  const level = Number(id);
  if (Number.isInteger(level) && level >= 1 && level <= levels.length) {
    return {
      title: `Level ${level}`,
      puzzle: levels[level - 1],
      next: level < levels.length ? String(level + 1) : null,
    };
  }
  const daily = /^daily-(\d{4}-\d{2}-\d{2})$/.exec(id)?.[1];
  if (daily && !Number.isNaN(parseDateKey(daily).getTime())) {
    return { title: 'Today’s puzzle', puzzle: generatePuzzle(dailySize(daily), hashSeed(id)), next: null };
  }
  if (/^surprise-\d+$/.test(id)) {
    const seed = hashSeed(id);
    return { title: 'Surprise puzzle', puzzle: generatePuzzle(seed % 2 ? 7 : 8, seed), next: surpriseId() };
  }
  return null;
}

export const surpriseId = () => `surprise-${Math.floor(Math.random() * 1_000_000_000)}`;
