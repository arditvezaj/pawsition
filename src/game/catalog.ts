import { HABITS, type Habit } from './habits.ts';
import { dailySize, parseDateKey } from './daily.ts';
import { generateInSteps, generatePuzzle } from './generator.ts';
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

type Recipe = { title: string; size: number; next: string | null };

/** How to make the puzzle for "daily-<date>" or "surprise-<number>". */
function recipeFor(id: string): Recipe | null {
  const daily = /^daily-(\d{4}-\d{2}-\d{2})$/.exec(id)?.[1];
  if (daily && !Number.isNaN(parseDateKey(daily).getTime())) {
    return { title: 'Today’s puzzle', size: dailySize(daily), next: null };
  }
  if (/^surprise-\d+$/.test(id))
    return { title: 'Surprise puzzle', size: hashSeed(id) % 2 ? 7 : 8, next: surpriseId() };
  return null;
}

const ready = new Map<string, Entry>();

function remember(id: string, { title, next }: Recipe, puzzle: Puzzle): Entry {
  const entry = { title, puzzle, next };
  ready.set(id, entry);
  return entry;
}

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
  const known = ready.get(id);
  if (known) return known;
  const recipe = recipeFor(id);
  return recipe && remember(id, recipe, generatePuzzle(recipe.size, hashSeed(id)));
}

const SLICE_MS = 5;

/**
 * Makes a puzzle ahead of time in slices shorter than a frame, so opening it is
 * instant and nothing stutters meanwhile. Returns a function that stops the work.
 */
export function prepare(id: string): () => void {
  const recipe = ready.has(id) ? null : recipeFor(id);
  if (!recipe) return () => {};
  const steps = generateInSteps(recipe.size, hashSeed(id));
  let timer: ReturnType<typeof setTimeout>;
  const work = () => {
    if (ready.has(id)) return;
    const end = Date.now() + SLICE_MS;
    while (Date.now() < end) {
      const step = steps.next();
      if (step.done) {
        remember(id, recipe, step.value);
        return;
      }
    }
    timer = setTimeout(work, 16);
  };
  // Wait for the screen that asked to finish appearing.
  timer = setTimeout(work, 400);
  return () => clearTimeout(timer);
}

export const surpriseId = () => `surprise-${Math.floor(Math.random() * 1_000_000_000)}`;
