import { StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import { useReducedMotion, useSharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { PET, type GameState } from '@/game/board';
import { isWater, petAt } from '@/game/habits';
import { praise } from '@/game/praise';
import { board } from '@/theme';

import { Cell } from './cell';
import { Cheer } from './cheer';
import { Gardens } from './gardens';

type Props = {
  game: GameState;
  wrong: Set<number>;
  solved: boolean;
  /** No more moves: solved, or out of hearts. */
  locked: boolean;
  celebrate: boolean;
  width: number;
  /** A finger landed, before it is known whether this is a tap or a slide. */
  onTouch: () => void;
  onTap: (cell: number) => void;
  onPlacePet: (cell: number) => void;
  onStroke: (phase: 'strokeStart' | 'strokeMove', cell: number) => void;
  onStrokeEnd: () => void;
};

const FRAME = 8;
const BASE_EDGE = 5;

export function BoardView({
  game,
  wrong,
  solved,
  locked,
  celebrate,
  width,
  onTouch,
  onTap,
  onPlacePet,
  onStroke,
  onStrokeEnd,
}: Props) {
  const { puzzle, cells, hint, found } = game;
  const n = puzzle.size;
  const size = Math.floor((width - FRAME * 2) / n);
  const reduced = useReducedMotion();
  const last = useSharedValue(-1);
  const point = useSharedValue({ x: 0, y: 0 });

  const cellAt = (x: number, y: number) => {
    'worklet';
    const c = Math.floor((x - FRAME) / size);
    const r = Math.floor((y - FRAME) / size);
    return r >= 0 && r < n && c >= 0 && c < n ? r * n + c : -1;
  };

  /** Visits every square between the last position and this one, so a fast swipe skips nothing. */
  const paintTo = (x: number, y: number) => {
    'worklet';
    const from = point.get();
    const steps = Math.max(1, Math.ceil(Math.hypot(x - from.x, y - from.y) / (size / 3)));
    for (let i = 0; i <= steps; i++) {
      const cell = cellAt(from.x + ((x - from.x) * i) / steps, from.y + ((y - from.y) * i) / steps);
      if (cell < 0 || cell === last.get()) continue;
      scheduleOnRN(onStroke, last.get() < 0 ? 'strokeStart' : 'strokeMove', cell);
      last.set(cell);
    }
    point.set({ x, y });
  };

  const pan = usePanGesture({
    enabled: !locked,
    minDistance: 10,
    maxPointers: 1,
    onBegin: (e) => {
      'worklet';
      // Remember where the finger landed. By the time a slide is recognised it may be squares away.
      point.set({ x: e.x, y: e.y });
      scheduleOnRN(onTouch);
    },
    onActivate: (e) => {
      'worklet';
      paintTo(e.x, e.y);
    },
    onUpdate: (e) => {
      'worklet';
      paintTo(e.x, e.y);
    },
    onFinalize: () => {
      'worklet';
      if (last.get() >= 0) scheduleOnRN(onStrokeEnd);
      last.set(-1);
    },
  });

  const hintAt = (cell: number) => {
    const change = hint?.changes.find((c) => c.cell === cell);
    if (change?.mark === PET) return 'pet';
    if (hint?.focus.includes(cell)) return 'focus';
    return change ? 'cross' : null;
  };

  return (
    <GestureDetector gesture={pan}>
      <View style={[styles.board, { width: size * n + FRAME * 2, height: size * n + FRAME * 2 + BASE_EDGE }]}>
        <View style={[styles.beds, { width: size * n, height: size * n }]}>
          <Gardens puzzle={puzzle} size={size} reduced={reduced} />
        </View>
        {cells.map((mark, i) => (
          <Cell
            key={i}
            index={i}
            row={Math.floor(i / n)}
            column={i % n}
            size={size}
            color={puzzle.colors[puzzle.regions[i]]}
            mark={mark}
            water={isWater(puzzle, i)}
            wrong={wrong.has(i)}
            hint={hintAt(i)}
            solved={solved}
            failed={game.misses.includes(i)}
            missed={game.miss?.cell === i ? game.hearts : null}
            celebrate={celebrate}
            fresh={found?.cell === i && mark === PET}
            reduced={reduced}
            onPress={onTap}
            onPlacePet={onPlacePet}
          />
        ))}
        {found && cells[found.cell] === PET && (
          <Cheer
            key={found.id}
            text={praise(petAt(puzzle, found.cell), found.count)}
            x={FRAME + (found.cell % n) * size}
            y={FRAME + Math.floor(found.cell / n) * size}
            size={size}
            boardWidth={size * n + FRAME * 2}
            reduced={reduced}
          />
        )}
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  board: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: FRAME,
    borderRadius: 26,
    borderBottomWidth: BASE_EDGE,
    borderBottomColor: board.baseEdge,
    backgroundColor: board.base,
    userSelect: 'none',
  },
  beds: { position: 'absolute', top: FRAME, left: FRAME },
});
