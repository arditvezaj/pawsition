/**
 * Writes src/game/levels.json: 20 classic levels from 5x5 to 8x8, easier ones
 * first within each size, then five levels for each pet habit. Run with: npm run levels
 */
import { writeFileSync } from 'node:fs';
import { generatePuzzle } from '../src/game/generator.ts';
import { HABITS } from '../src/game/habits.ts';

const PLAN = [
  { size: 5, count: 3 },
  { size: 6, count: 5 },
  { size: 7, count: 6 },
  { size: 8, count: 6 },
];
const POOL = 200;

const classic = PLAN.flatMap(({ size, count }) => {
  const pool = Array.from({ length: POOL }, (_, i) => generatePuzzle(size, size * 10_000 + i));
  pool.sort((a, b) => a.difficulty - b.difficulty);
  // Skip the very easiest and strangest boards, then spread evenly across the rest.
  return Array.from({ length: count }, (_, i) => pool[Math.round(POOL * (0.1 + (0.85 * i) / (count - 1)))]);
});

// Each habit starts alone on small boards, then mixes with the ones already learned.
const STEPS = [
  { size: 6, older: 0, ease: 0.1 },
  { size: 6, older: 0, ease: 0.6 },
  { size: 7, older: 0, ease: 0.5 },
  { size: 7, older: 1, ease: 0.6 },
  { size: 8, older: 3, ease: 0.8 },
];
const HABIT_POOL = 30;

const withHabits = HABITS.flatMap((habit, chapter) =>
  STEPS.map(({ size, older, ease }, step) => {
    const known = HABITS.slice(0, chapter).reverse().slice(0, older);
    const seed = 1_000_000 + chapter * 10_000 + step * 1_000;
    const pool = Array.from({ length: HABIT_POOL }, (_, i) => generatePuzzle(size, seed + i, [habit, ...known]));
    pool.sort((a, b) => a.difficulty - b.difficulty);
    return pool[Math.round((HABIT_POOL - 1) * ease)];
  }),
);

const levels = [...classic, ...withHabits];
const lines = levels.map((l) => '  ' + JSON.stringify(l));
writeFileSync(new URL('../src/game/levels.json', import.meta.url), `[\n${lines.join(',\n')}\n]\n`);
console.log(levels.map((l, i) => `${i + 1}: ${l.size}x${l.size} difficulty ${l.difficulty} ${l.habits?.join(', ') ?? ''}`).join('\n'));
