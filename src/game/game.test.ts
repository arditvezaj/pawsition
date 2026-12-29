import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { CROSS, EMPTY, PET, conflicts, findHint, gameReducer, isSolved, newGame, petsHome, problem, type Mark } from './board.ts';
import { gardenShape } from '../screens/play/garden-shape.ts';
import { dailySize, dateKey, streak } from './daily.ts';
import { DIFFICULTIES, currentPlace, nextLevel, placeOf } from './difficulty.ts';
import { freshHelp, hintsFor, noHintsText } from './help.ts';
import { generatePuzzle } from './generator.ts';
import { HABITS, isWater } from './habits.ts';
import { solveByLogic } from './logic.ts';
import { clash, countSolutions, neighbours, type Puzzle } from './puzzle.ts';
import { petName } from './names.ts';
import { hashSeed } from './rng.ts';

const levels: Puzzle[] = JSON.parse(readFileSync(new URL('./levels.json', import.meta.url), 'utf8'));

function checkPuzzle(p: Puzzle, name: string) {
  const n = p.size;
  assert.equal(p.regions.length, n * n, name);
  assert.equal(new Set(p.colors).size, n, `${name}: every garden has its own colour`);
  for (const a of p.solution) for (const b of p.solution) assert.ok(!clash(p, a, b), `${name}: pets clash`);
  assert.equal(countSolutions(p), 1, `${name}: must have exactly one solution`);
  assert.deepEqual(solveByLogic(p).pets, p.solution, `${name}: must be solvable without guessing`);
  for (let g = 0; g < n; g++) {
    const cells = p.regions.flatMap((x, c) => (x === g ? [c] : []));
    const seen = new Set([cells[0]]);
    for (const c of seen) for (const x of neighbours(n, c)) if (p.regions[x] === g) seen.add(x);
    assert.equal(seen.size, cells.length, `${name}: garden ${g} is in one piece`);
  }
}

const classic = levels.slice(0, 20);
const habitLevels = levels.slice(20);

/** Every answer to a puzzle, with the rules written out again from scratch. Shares no code with the game. */
function answers(p: Puzzle, habits: readonly string[] = p.habits ?? []): number[][] {
  const n = p.size;
  const found: number[][] = [];
  const visit = (cols: number[]) => {
    const row = cols.length;
    if (row < n) {
      for (let c = 0; c < n; c++) {
        if (!cols.includes(c) && (row === 0 || Math.abs(cols[row - 1] - c) > 1)) visit([...cols, c]);
      }
      return;
    }
    const at: Record<string, [number, number]> = {};
    cols.forEach((c, r) => (at[petName(p.colors[p.regions[r * n + c]])] = [r, c]));
    if (Object.keys(at).length !== n) return;
    const wet = (r: number, c: number) => r >= 0 && c >= 0 && r < n && c < n && !!p.water?.includes(r * n + c);
    if (cols.some((c, r) => wet(r, c))) return;
    const edge = ([r, c]: [number, number]) => Math.min(r, c, n - 1 - r, n - 1 - c) === 0;
    if (habits.includes('owl') && !edge(at.owl)) return;
    if (habits.includes('bunny') && edge(at.bunny)) return;
    if (habits.includes('penguin')) {
      const [r, c] = at.penguin;
      if (!wet(r - 1, c) && !wet(r + 1, c) && !wet(r, c - 1) && !wet(r, c + 1)) return;
    }
    if (habits.includes('cat')) {
      const [a, b] = [at.cat, at.dog];
      if (a[0] - a[1] === b[0] - b[1] || a[0] + a[1] === b[0] + b[1]) return;
    }
    found.push(cols.map((c, r) => r * n + c));
  };
  visit([]);
  return found;
}

test('each habit gets five levels, introduced one at a time', () => {
  assert.equal(habitLevels.length, 20);
  habitLevels.forEach((p, i) => {
    const chapter = Math.floor(i / 5);
    assert.equal(p.habits?.[0], HABITS[chapter]);
    assert.ok(p.habits?.every((h) => HABITS.indexOf(h) <= chapter), `level ${i + 21} uses a habit not met yet`);
    if (i % 5 < 3) assert.equal(p.habits?.length, 1);
  });
});

test('habit levels have one answer, and every habit is needed to find it', () => {
  habitLevels.forEach((p, i) => {
    checkPuzzle(p, `level ${i + 21}`);
    assert.deepEqual(answers(p), [p.solution], `level ${i + 21}`);
    for (const habit of p.habits!) {
      assert.ok(answers(p, p.habits!.filter((h) => h !== habit)).length > 1, `level ${i + 21} does not need ${habit}`);
    }
  });
});

test('water cannot be marked, but a slide can cross it', () => {
  const p = habitLevels[10];
  const water = p.water![0];
  const land = p.regions.findIndex((_, c) => !isWater(p, c));
  for (const type of ['tap', 'placePet'] as const) {
    assert.equal(gameReducer(newGame(p), { type, cell: water }).cells[water], EMPTY);
  }
  let game = gameReducer(newGame(p), { type: 'strokeStart', cell: water });
  game = gameReducer(game, { type: 'strokeMove', cell: land });
  assert.deepEqual([game.cells[water], game.cells[land]], [EMPTY, CROSS]);
});

test('a pet that breaks its habit is flagged with the rule', () => {
  const place = (p: Puzzle, cells: number[]) => newGame(p).cells.map((_, c): Mark => (cells.includes(c) ? PET : EMPTY));
  const gardenOf = (p: Puzzle, pet: string) =>
    p.regions.flatMap((g, c) => (petName(p.colors[g]) === pet && !isWater(p, c) ? [c] : []));
  const flagged = (p: Puzzle, pet: string) => gardenOf(p, pet).filter((c) => conflicts(p, place(p, [c])).size > 0);
  const [owl, bunny, penguin, cat] = [0, 5, 10, 15].map((i) => habitLevels[i]);
  for (const [p, pet] of [[owl, 'owl'], [bunny, 'bunny'], [penguin, 'penguin']] as const) {
    const bad = flagged(p, pet);
    assert.ok(bad.length > 0 && bad.length < gardenOf(p, pet).length, pet);
    assert.match(problem(p, place(p, [bad[0]])) ?? '', new RegExp(`The ${pet}`));
  }
  const pairs = gardenOf(cat, 'cat').flatMap((a) => gardenOf(cat, 'dog').map((b) => [a, b]));
  const far = pairs.find(([a, b]) => {
    const [dr, dc] = [Math.floor(a / 6) - Math.floor(b / 6), (a % 6) - (b % 6)].map(Math.abs);
    return dr === dc && dr > 1;
  });
  assert.ok(far);
  assert.match(problem(cat, place(cat, far)) ?? '', /cat and the dog/);
});

test('the 20 classic levels are valid and grow from 5x5 to 8x8', () => {
  assert.equal(classic.length, 20);
  classic.forEach((p, i) => checkPuzzle(p, `level ${i + 1}`));
  for (const p of classic) assert.deepEqual(answers(p), [p.solution]);
  assert.equal(levels[0].size, 5);
  assert.equal(levels[19].size, 8);
  assert.equal(new Set(levels.map((l) => l.regions.join())).size, 40);
});

test('a full year of daily puzzles is valid', () => {
  for (let i = 0; i < 365; i++) {
    const key = dateKey(new Date(2027, 0, 1 + i));
    checkPuzzle(generatePuzzle(dailySize(key), hashSeed(`daily-${key}`)), key);
  }
});

test('the same seed always gives the same puzzle', () => {
  assert.deepEqual(generatePuzzle(8, 42), generatePuzzle(8, 42));
});

test('the solution counter agrees that an all-free board has many solutions', () => {
  const rows = Array.from({ length: 36 }, (_, c) => Math.floor(c / 6));
  assert.equal(countSolutions({ ...levels[3], regions: rows }, 1000), 90);
});

test('following hints alone solves every level, and each hint is correct', () => {
  for (const p of levels) {
    let game = newGame(p, null, 3, [], { ...freshHelp(p), left: 200, max: 200 });
    for (let i = 0; i < 200 && !isSolved(p, game.cells); i++) {
      game = gameReducer(game, { type: 'hint' });
      const changes = game.hint?.changes ?? [];
      assert.ok(changes.length > 0);
      for (const { cell, mark } of changes) {
        assert.equal(mark, p.solution.includes(cell) ? PET : CROSS);
      }
      game = gameReducer(game, { type: 'applyHint' });
    }
    assert.ok(isSolved(p, game.cells));
  }
});

test('hints point out mistakes first', () => {
  const p = levels[5];
  const empty = p.regions.findIndex((_, c) => !p.solution.includes(c));
  const cells = newGame(p).cells;
  const withPet = cells.map((m, c): Mark => (c === empty ? PET : m));
  assert.deepEqual(findHint(p, withPet)?.changes, [{ cell: empty, mark: EMPTY }]);
  const withCross = cells.map((m, c): Mark => (c === p.solution[2] ? CROSS : m));
  assert.deepEqual(findHint(p, withCross)?.changes, [{ cell: p.solution[2], mark: EMPTY }]);
});

test('a single tap only adds or removes a cross, never a pet', () => {
  let game = newGame(levels[0]);
  const seen: Mark[] = [];
  for (let i = 0; i < 4; i++) {
    game = gameReducer(game, { type: 'tap', cell: 7 });
    seen.push(game.cells[7]);
  }
  assert.deepEqual(seen, [CROSS, EMPTY, CROSS, EMPTY]);
});

test('a double tap places or removes a pet as one undo step', () => {
  const doubleTap = (g: ReturnType<typeof newGame>) =>
    gameReducer(gameReducer(g, { type: 'tap', cell: home }), { type: 'secondTap', cell: home });
  const home = levels[0].solution[1];
  const empty = newGame(levels[0]);
  const crossed = gameReducer(empty, { type: 'tap', cell: home });
  for (const start of [empty, crossed]) {
    const placed = doubleTap(start);
    assert.equal(placed.cells[home], PET);
    assert.equal(placed.hearts, 3);
    assert.deepEqual(gameReducer(placed, { type: 'undo' }).cells, start.cells);
    assert.equal(doubleTap(placed).cells[home], EMPTY);
  }
});

test('a drag crosses squares, leaves pets alone and undoes in one step', () => {
  let game = newGame(levels[0]);
  game = newGame(levels[0], game.cells.map((m, c): Mark => (c === 1 ? PET : m)));
  const before = game.cells;
  game = gameReducer(game, { type: 'strokeStart', cell: 0 });
  for (const cell of [1, 2, 3]) game = gameReducer(game, { type: 'strokeMove', cell });
  game = gameReducer(game, { type: 'strokeEnd' });
  assert.deepEqual(game.cells.slice(0, 4), [CROSS, PET, CROSS, CROSS]);
  assert.deepEqual(gameReducer(game, { type: 'undo' }).cells, before);
});

test('touching pets conflict, and a solved board locks', () => {
  const p = levels[0];
  const cells = newGame(p).cells.map((_, c): Mark => (c === 0 || c === p.size + 1 ? PET : EMPTY));
  assert.deepEqual([...conflicts(p, cells)], [0, p.size + 1]);
  const solved = newGame(p, newGame(p).cells.map((_, c): Mark => (p.solution.includes(c) ? PET : EMPTY)));
  assert.ok(isSolved(p, solved.cells));
  assert.equal(gameReducer(solved, { type: 'tap', cell: 0 }), solved);
});

test('a wrong pet costs a heart and becomes a cross, and undo does not give it back', () => {
  const p = levels[0];
  const wrong = p.regions.findIndex((_, c) => !p.solution.includes(c));
  let game = gameReducer(newGame(p), { type: 'tap', cell: wrong });
  assert.equal(game.hearts, 3, 'crosses are free');
  game = gameReducer(game, { type: 'secondTap', cell: wrong });
  assert.deepEqual([game.hearts, game.cells[wrong], game.miss?.cell], [2, CROSS, wrong]);
  game = gameReducer(game, { type: 'undo' });
  assert.deepEqual([game.hearts, game.cells[wrong]], [2, CROSS], 'nothing to undo, the cross stays');
  game = gameReducer(game, { type: 'tap', cell: p.solution[0] });
  game = gameReducer(game, { type: 'undo' });
  assert.deepEqual([game.cells[p.solution[0]], game.cells[wrong], game.miss], [EMPTY, CROSS, null]);
  for (const type of ['tap', 'secondTap', 'placePet', 'strokeMove'] as const) {
    assert.equal(gameReducer(game, { type, cell: wrong }), game, `${type} on a wrong guess does nothing`);
  }
  game = gameReducer(gameReducer(game, { type: 'tap', cell: p.solution[0] }), { type: 'clear' });
  assert.deepEqual([game.hearts, game.cells.filter((m) => m !== EMPTY)], [2, [CROSS]], 'clear keeps it too');
  assert.deepEqual(gameReducer(game, { type: 'restart' }), newGame(p));
});

test('three mistakes lock the board until a restart', () => {
  const p = levels[0];
  const wrong = p.regions.flatMap((_, c) => (p.solution.includes(c) ? [] : [c]));
  let game = newGame(p);
  for (const cell of wrong.slice(0, 3)) game = gameReducer(game, { type: 'placePet', cell });
  assert.equal(game.hearts, 0);
  for (const action of [
    { type: 'tap', cell: wrong[5] },
    { type: 'placePet', cell: p.solution[0] },
    { type: 'strokeStart', cell: wrong[5] },
    { type: 'undo' },
    { type: 'clear' },
    { type: 'hint' },
  ] as const) {
    assert.equal(gameReducer(game, action), game, action.type);
  }
  assert.deepEqual(gameReducer(game, { type: 'restart' }), newGame(p));
});

test('harder puzzles get more hints, always from 1 to 4', () => {
  const byWork = levels.map((p) => ({ work: solveByLogic(p).difficulty, hints: hintsFor(p) }));
  byWork.sort((a, b) => a.work - b.work);
  byWork.slice(1).forEach(({ hints }, i) => assert.ok(hints >= byWork[i].hints));
  assert.deepEqual([...new Set(byWork.map(({ hints }) => hints))], [1, 2, 3, 4]);
});

test('a hint costs one, seeing it again or a tidy-up tip costs nothing, and they run out', () => {
  const ask = (g: ReturnType<typeof newGame>) => gameReducer(g, { type: 'hint' });
  for (const p of levels) {
    let game = newGame(p);
    let paid = 0;
    for (let i = 0; i < 200 && !game.outOfHints && !isSolved(p, game.cells); i++) {
      const before = game.help.left;
      game = ask(game);
      if (game.outOfHints) break;
      assert.ok(game.hint);
      assert.equal(game.help.left, game.hint.free ? before : before - 1);
      if (!game.hint.free) paid++;
      const again = ask(gameReducer(game, { type: 'closeHint' }));
      assert.equal(again.help.left, game.help.left, 'the same hint is only paid for once');
      game = gameReducer(again, { type: 'applyHint' });
    }
    assert.ok(paid <= hintsFor(p), 'pets placed by a hint never earn one back');
    assert.ok(game.outOfHints || isSolved(p, game.cells));
    if (!game.outOfHints) continue;
    assert.deepEqual([game.help.left, game.hint], [0, null]);
    assert.equal(gameReducer(game, { type: 'undo' }).help.left, 0, 'undo gives no hint back');
  }
});

test('three pets in a row earn a used hint back, and a mistake starts the count again', () => {
  const p = levels[19];
  const wrong = p.regions.findIndex((_, c) => !p.solution.includes(c));
  const used = { ...freshHelp(p), left: 0 };
  const start = newGame(p, null, 3, [], used);
  const place = (g: ReturnType<typeof newGame>, ...cells: number[]) =>
    cells.reduce((state, cell) => gameReducer(state, { type: 'placePet', cell }), g);
  const [a, b, c, d, e] = p.solution;
  const three = place(start, a, b, c);
  assert.deepEqual([three.help.left, three.found?.earnedHint], [1, true]);
  assert.equal(place(start, a, b, wrong, c, d).help.left, 0);
  assert.equal(place(start, a, b, wrong, c, d, e).help.left, 1);
  let farm = start;
  for (let i = 0; i < 5; i++) farm = gameReducer(place(farm, a), { type: 'undo' });
  assert.deepEqual([farm.help.left, farm.help.streak], [0, 1], 'the same pet only counts once');
  const full = place(newGame(p), a, b, c, d);
  assert.equal(full.help.left, full.help.max, 'never more than the puzzle started with');
  assert.match(noHintsText(used, 8), /3 pets in a row/);
  assert.match(noHintsText(used, 2), /nearly there/);
});

test('finding pets counts up and undo takes the last one back', () => {
  const p = levels[0];
  let game = newGame(p);
  p.solution.slice(0, 2).forEach((cell) => (game = gameReducer(game, { type: 'placePet', cell })));
  assert.deepEqual([game.found?.count, game.found?.cell, petsHome(p, game.cells)], [2, p.solution[1], 2]);
  const crossed = gameReducer(game, { type: 'tap', cell: p.solution[3] });
  assert.equal(crossed.found, game.found, 'the praise stays up while the player moves on');
  game = gameReducer(game, { type: 'undo' });
  assert.deepEqual([game.found, petsHome(p, game.cells)], [null, 1]);
});

test('garden outlines are closed and stay inside their squares', () => {
  for (const p of levels) {
    for (let garden = 0; garden < p.size; garden++) {
      const path = gardenShape(p.regions, p.size, garden, 100, 3, 20);
      const cells = p.regions.flatMap((g, c) => (g === garden ? [c] : []));
      const numbers = path.match(/-?\d+(\.\d+)?/g)!.map(Number);
      const xs = numbers.filter((_, i) => i % 2 === 0);
      const ys = numbers.filter((_, i) => i % 2 === 1);
      const columns = cells.map((c) => c % p.size);
      const rows = cells.map((c) => Math.floor(c / p.size));
      assert.equal(Math.min(...xs), Math.min(...columns) * 100 + 3);
      assert.equal(Math.max(...xs), Math.max(...columns) * 100 + 97);
      assert.equal(Math.min(...ys), Math.min(...rows) * 100 + 3);
      assert.equal(Math.max(...ys), Math.max(...rows) * 100 + 97);
      assert.equal(path.match(/M/g)!.length, path.match(/Z/g)!.length);
    }
  }
});

test('every level is in exactly one difficulty, and difficulties never overlap', () => {
  const all = DIFFICULTIES.flatMap((d) => [...d.ids]);
  assert.deepEqual([...all].sort((a, b) => a - b), levels.map((_, i) => i + 1));
  const board = (id: number) => levels[id - 1];
  const hard = (id: number) => solveByLogic(board(id)).difficulty;
  DIFFICULTIES.slice(1).forEach(({ ids }, i) => {
    for (const lower of DIFFICULTIES[i].ids) {
      for (const upper of ids) {
        assert.ok(board(lower).size <= board(upper).size, `${lower} is bigger than ${upper}`);
        // Small boards that teach a new pet are the one exception.
        if (board(lower).size === board(upper).size && board(lower).size > 6) {
          assert.ok(hard(lower) <= hard(upper), `${lower} is harder than ${upper}`);
        }
      }
    }
  });
});

test('the current level is the first unsolved one, and next skips solved levels', () => {
  const easy = DIFFICULTIES[0].ids;
  const solved = new Set([easy[0], easy[1], easy[3]].map(String));
  assert.equal(currentPlace(0, solved), 2);
  assert.equal(currentPlace(1, solved), 0, 'each difficulty keeps its own place');
  assert.deepEqual(placeOf(easy[3]), { difficulty: 0, place: 3 });
  assert.equal(nextLevel(easy[2], solved), String(easy[4]));
  assert.equal(nextLevel(easy.at(-1)!, solved), String(easy[2]), 'goes back to a skipped level');
  const most = new Set(easy.slice(0, -1).map(String));
  assert.equal(nextLevel(easy.at(-1)!, most), null);
  assert.equal(currentPlace(0, new Set(easy.map(String))), null);
});

test('streak survives an unsolved today and stops at a gap', () => {
  const today = new Date(2027, 2, 2);
  const on = (...keys: string[]) => (k: string) => keys.includes(k);
  assert.equal(streak(on('2027-03-01', '2027-02-28'), today), 2);
  assert.equal(streak(on('2027-03-02', '2027-03-01'), today), 2);
  assert.equal(streak(on('2027-02-28'), today), 0);
});
