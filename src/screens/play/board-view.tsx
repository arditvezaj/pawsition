import { StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import { useSharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { PET, type GameState } from '@/game/board';
import { isWater } from '@/game/habits';
import type { Puzzle } from '@/game/puzzle';
import { board } from '@/theme';

import { Cell } from './cell';

type Props = {
  game: GameState;
  wrong: Set<number>;
  solved: boolean;
  width: number;
  /** A finger landed, before it is known whether this is a tap or a slide. */
  onTouch: () => void;
  onTap: (cell: number) => void;
  onPlacePet: (cell: number) => void;
  onStroke: (phase: 'strokeStart' | 'strokeMove', cell: number) => void;
  onStrokeEnd: () => void;
};

const FRAME = 4;

export function BoardView({ game, wrong, solved, width, onTouch, onTap, onPlacePet, onStroke, onStrokeEnd }: Props) {
  const { puzzle, cells, hint } = game;
  const n = puzzle.size;
  const size = Math.floor((width - FRAME * 2) / n);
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
    enabled: !solved,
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
      <View style={[styles.board, { width: size * n + FRAME * 2, height: size * n + FRAME * 2 }]}>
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
            celebrate={solved}
            onPress={onTap}
            onPlacePet={onPlacePet}
          />
        ))}
        <Fences puzzle={puzzle} size={size} />
      </View>
    </GestureDetector>
  );
}

/** Lines between squares: thick between two gardens, thin inside one. */
function Fences({ puzzle, size }: { puzzle: Puzzle; size: number }) {
  const { size: n, regions } = puzzle;
  return (
    <View style={styles.fences}>
      {regions.flatMap((garden, i) => {
        const r = Math.floor(i / n);
        const c = i % n;
        const lines = [];
        if (c < n - 1) {
          const w = regions[i + 1] === garden ? 1 : 3;
          lines.push(
            <View key={`v${i}`} style={[w === 1 ? styles.thin : styles.thick, { left: (c + 1) * size - w / 2, top: r * size - (w === 3 ? 1.5 : 0), width: w, height: size + (w === 3 ? 3 : 0) }]} />,
          );
        }
        if (r < n - 1) {
          const h = regions[i + n] === garden ? 1 : 3;
          lines.push(
            <View key={`h${i}`} style={[h === 1 ? styles.thin : styles.thick, { top: (r + 1) * size - h / 2, left: c * size - (h === 3 ? 1.5 : 0), height: h, width: size + (h === 3 ? 3 : 0) }]} />,
          );
        }
        return lines;
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  board: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    borderWidth: FRAME,
    borderColor: board.ink,
    borderRadius: 14,
    overflow: 'hidden',
    userSelect: 'none',
  },
  fences: { ...StyleSheet.absoluteFill, pointerEvents: 'none' },
  thin: { position: 'absolute', backgroundColor: board.ink, opacity: 0.18 },
  thick: { position: 'absolute', backgroundColor: board.ink },
});
