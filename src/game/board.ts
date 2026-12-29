import { HABIT_TEXT, brokenHabit, catMeetsDog, isWater, petAt } from './habits.ts';
import { deduce, type Step, type Unit } from './logic.ts';
import { gardenName } from './names.ts';
import { basicClash, clash, isHabitable, type Puzzle } from './puzzle.ts';

export const EMPTY = 0;
export const CROSS = 1;
export const PET = 2;
export type Mark = typeof EMPTY | typeof CROSS | typeof PET;

export type Hint = {
  text: string;
  /** Cells the hint talks about. */
  focus: number[];
  /** Changes made when the player asks to apply it. */
  changes: { cell: number; mark: Mark }[];
};

export type GameState = {
  puzzle: Puzzle;
  cells: Mark[];
  history: Mark[][];
  hint: Hint | null;
  /** What the current drag paints, or null when no drag is active. */
  stroke: Mark | null;
};

export type GameAction =
  | { type: 'tap'; cell: number }
  /** The second tap of a double tap. It replaces what the first tap did, so undo sees one move. */
  | { type: 'secondTap'; cell: number }
  | { type: 'placePet'; cell: number }
  | { type: 'strokeStart'; cell: number }
  | { type: 'strokeMove'; cell: number }
  | { type: 'strokeEnd' }
  | { type: 'undo' }
  | { type: 'clear' }
  | { type: 'hint' }
  | { type: 'applyHint' }
  | { type: 'closeHint' };

const cellsWith = (cells: Mark[], mark: Mark) => cells.flatMap((m, c) => (m === mark ? [c] : []));

export function newGame(puzzle: Puzzle, saved?: Mark[] | null): GameState {
  const total = puzzle.size * puzzle.size;
  const cells = saved?.length === total ? saved : new Array<Mark>(total).fill(EMPTY);
  return { puzzle, cells, history: [], hint: null, stroke: null };
}

/** Pets that break a rule with another pet. */
export function conflicts(puzzle: Puzzle, cells: Mark[]): Set<number> {
  const pets = cellsWith(cells, PET);
  return new Set(pets.filter((a) => !isHabitable(puzzle, a) || pets.some((b) => clash(puzzle, a, b))));
}

/** Says which rule is broken, or null when all is well so far. */
export function problem(puzzle: Puzzle, cells: Mark[]): string | null {
  const pets = cellsWith(cells, PET);
  if (pets.some((a) => pets.some((b) => basicClash(puzzle, a, b)))) {
    return 'The outlined pets are too close or share a row, column or garden.';
  }
  for (const pet of pets) {
    const habit = brokenHabit(puzzle, pet);
    if (habit) return HABIT_TEXT[habit].rule;
  }
  return pets.some((a) => pets.some((b) => a !== b && catMeetsDog(puzzle, a, b))) ? HABIT_TEXT.cat.rule : null;
}

export function isSolved(puzzle: Puzzle, cells: Mark[]): boolean {
  return cellsWith(cells, PET).length === puzzle.size && conflicts(puzzle, cells).size === 0;
}

/** Applies marks as one undo step. */
function change(state: GameState, changes: { cell: number; mark: Mark }[]): GameState {
  const cells = [...state.cells];
  for (const { cell, mark } of changes) cells[cell] = mark;
  return { ...state, cells, history: [...state.history, state.cells], hint: null };
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  const { puzzle, cells, history, hint } = state;
  if (action.type === 'closeHint') return { ...state, hint: null };
  if (action.type === 'strokeEnd') return { ...state, stroke: null };
  if (action.type !== 'clear' && isSolved(puzzle, cells)) return state;
  if ('cell' in action && isWater(puzzle, action.cell)) {
    // A slide may begin on water and carry on over land.
    return action.type === 'strokeStart' ? { ...change(state, []), stroke: CROSS } : state;
  }

  switch (action.type) {
    case 'tap':
      return change(state, [{ cell: action.cell, mark: cells[action.cell] === EMPTY ? CROSS : EMPTY }]);
    case 'secondTap': {
      const before = history.at(-1);
      if (!before) return state;
      const next = [...before];
      next[action.cell] = before[action.cell] === PET ? EMPTY : PET;
      return { ...state, cells: next, hint: null };
    }
    case 'placePet':
      return change(state, [{ cell: action.cell, mark: PET }]);
    case 'strokeStart': {
      const from = cells[action.cell];
      const stroke = from === CROSS ? EMPTY : CROSS;
      // Dragging never removes a pet. The whole drag is one undo step.
      const started = from === PET ? change(state, []) : change(state, [{ cell: action.cell, mark: stroke }]);
      return { ...started, stroke };
    }
    case 'strokeMove': {
      const { stroke } = state;
      if (stroke === null || cells[action.cell] === PET || cells[action.cell] === stroke) return state;
      const next = [...cells];
      next[action.cell] = stroke;
      return { ...state, cells: next };
    }
    case 'undo':
      if (history.length === 0) return state;
      return { ...state, cells: history[history.length - 1], history: history.slice(0, -1), hint: null };
    case 'clear':
      return cells.every((m) => m === EMPTY)
        ? state
        : { ...state, cells: cells.map(() => EMPTY), history: [...history, cells], hint: null };
    case 'hint':
      return { ...state, hint: findHint(puzzle, cells) };
    case 'applyHint':
      return hint ? change(state, hint.changes) : state;
  }
}

/** The easiest helpful thing to say about the current board. */
export function findHint(puzzle: Puzzle, cells: Mark[]): Hint | null {
  const wrongPet = cells.findIndex((m, c) => m === PET && !puzzle.solution.includes(c));
  if (wrongPet >= 0) {
    return {
      text: `The ${petAt(puzzle, wrongPet)} can’t live here. Take it back and look again.`,
      focus: [wrongPet],
      changes: [{ cell: wrongPet, mark: EMPTY }],
    };
  }
  const wrongCross = puzzle.solution.find((c) => cells[c] === CROSS);
  if (wrongCross !== undefined) {
    return {
      text: 'This square is crossed out, but a pet could still live here. Clear the mark.',
      focus: [wrongCross],
      changes: [{ cell: wrongCross, mark: EMPTY }],
    };
  }
  const step = deduce(puzzle, cellsWith(cells, PET), cellsWith(cells, CROSS));
  if (!step) return null;
  return {
    text: explain(puzzle, step),
    focus: step.focus,
    changes:
      step.place !== undefined
        ? [{ cell: step.place, mark: PET }]
        : step.remove.map((cell) => ({ cell, mark: CROSS })),
  };
}

const gardenOf = (p: Puzzle, garden: number) => gardenName(p.colors[garden]);

function joined(items: (string | number)[]): string {
  if (items.length < 2) return items.join('');
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

function unitName(p: Puzzle, unit: Unit): string {
  return unit.kind === 'garden' ? `the ${gardenOf(p, unit.index)} garden` : `${unit.kind} ${unit.index + 1}`;
}

function explain(p: Puzzle, { reason, focus, remove }: Step): string {
  const byDiagonal = remove.some((c) => focus.some((f) => catMeetsDog(p, f, c) && !basicClash(p, f, c)));
  const reminder = byDiagonal ? ' Remember, the cat and the dog never share a diagonal.' : '';
  switch (reason.type) {
    case 'habit':
      return `${HABIT_TEXT[reason.habit].rule} Cross out the marked squares in its garden.`;
    case 'home':
      return `The ${petAt(p, reason.pet)} is home. Cross out the rest of its row, column and garden, and every square touching it.${reminder}`;
    case 'last':
      return `Only one square is left in ${unitName(p, reason.unit)}, so a pet must live there.`;
    case 'blocks':
      return `One of the outlined squares in ${unitName(p, reason.unit)} gets a pet. Whichever it is, the marked squares are ruled out.${reminder}`;
    case 'gardensInLines':
    case 'linesInGardens': {
      const gardens = joined(reason.gardens.map((g) => gardenOf(p, g)));
      const lines = `${reason.lines[0].kind}s ${joined(reason.lines.map((l) => l.index + 1))}`;
      return reason.type === 'gardensInLines'
        ? `The ${gardens} gardens only have room in ${lines}. No other garden can use those ${reason.lines[0].kind}s.`
        : `The free squares in ${lines} are all in the ${gardens} gardens. Pets from those gardens must live there.`;
    }
  }
}
