/**
 * Every level belongs to exactly one difficulty. The numbers are places in levels.json,
 * which saved progress uses too, so reordering here never loses anyone's solved levels.
 */
export const DIFFICULTIES = [
  { name: 'Easy', about: '5 or 6 pets', ids: [1, 2, 3, 4, 5, 21, 6, 22, 26, 7] },
  { name: 'Medium', about: '6 or 7 pets, some fussy', ids: [31, 36, 9, 37, 27, 32, 10, 11, 24, 8] },
  { name: 'Hard', about: '7 pets, trickier clues', ids: [28, 34, 23, 33, 39, 12, 29, 13, 38, 14] },
  { name: 'Expert', about: '8 pets, some very fussy', ids: [15, 16, 17, 18, 35, 30, 40, 19, 25, 20] },
] as const satisfies readonly { name: string; about: string; ids: readonly number[] }[];

/** Which difficulty a level is in and its number there, both counted from 0. */
export function placeOf(level: number): { difficulty: number; place: number } | null {
  const difficulty = DIFFICULTIES.findIndex(({ ids }) => (ids as readonly number[]).includes(level));
  if (difficulty < 0) return null;
  return { difficulty, place: (DIFFICULTIES[difficulty].ids as readonly number[]).indexOf(level) };
}

const isOpen = (id: number, solved: Set<string>) => !solved.has(String(id));

/** The level the player is at: the first unsolved one, or null when the difficulty is complete. */
export function currentPlace(difficulty: number, solved: Set<string>): number | null {
  const place = DIFFICULTIES[difficulty].ids.findIndex((id) => isOpen(id, solved));
  return place < 0 ? null : place;
}

/** The next unsolved level in the same difficulty, going back to skipped ones at the end. */
export function nextLevel(level: number, solved: Set<string>): string | null {
  const at = placeOf(level);
  if (!at) return null;
  const ids = DIFFICULTIES[at.difficulty].ids;
  const next = [...ids.slice(at.place + 1), ...ids.slice(0, at.place)].find((id) => isOpen(id, solved));
  return next === undefined ? null : String(next);
}
