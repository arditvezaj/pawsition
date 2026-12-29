import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useReducer, useRef } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { conflicts, gameReducer, isSolved, newGame, problem } from '@/game/board';
import { HABIT_TEXT } from '@/game/habits';
import type { Puzzle } from '@/game/puzzle';
import { loadBoard, saveBoard, saveSolved } from '@/storage';
import { MAX_WIDTH, font, space, useTheme } from '@/theme';

import { BoardView } from './board-view';
import { HabitList } from './habit-list';

type Props = {
  id: string;
  puzzle: Puzzle;
  /** Surprise puzzles are one-offs, so they are not kept. */
  keep: boolean;
  nextLabel: string;
  onNext: () => void;
};

const DOUBLE_TAP_MS = 350;
const RULES = 'One pet in every row, column and garden. Pets never touch, not even at the corners.';
const HOW_TO_MARK = 'Tap for a cross, double-tap for a pet. Slide to cross out several.';

const buzz = (run: () => Promise<void>) => {
  if (Platform.OS !== 'web') void run();
};

export function Play({ id, puzzle, keep, nextLabel, onNext }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const [game, dispatch] = useReducer(gameReducer, null, () => newGame(puzzle, keep ? loadBoard(id) : null));

  const { cells, hint } = game;
  const solved = isSolved(puzzle, cells);
  const wrong = conflicts(puzzle, cells);
  const trouble = problem(puzzle, cells);
  const habits = puzzle.habits ?? [];
  const habitRows = Math.ceil(habits.length / 2);
  const width = Math.min(
    window.width - space.md * 2,
    MAX_WIDTH,
    Math.max(280, window.height - 340 - habitRows * 44),
  );

  useEffect(() => {
    if (!keep) return;
    saveBoard(id, cells);
    if (solved) saveSolved(id);
  }, [id, keep, cells, solved]);

  useEffect(() => {
    if (solved) buzz(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
  }, [solved]);

  const lastTap = useRef({ cell: -1, time: 0 });
  /** True from the start of a slide until its release has been dealt with. */
  const sliding = useRef(false);

  const slideTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const onTouch = useCallback(() => {
    clearTimeout(slideTimer.current);
    sliding.current = false;
  }, []);
  const onTap = useCallback((cell: number) => {
    // Letting go at the end of a slide can also count as a press. It must not change the square.
    if (sliding.current) return;
    const now = Date.now();
    const second = lastTap.current.cell === cell && now - lastTap.current.time < DOUBLE_TAP_MS;
    lastTap.current = { cell: second ? -1 : cell, time: now };
    if (second) buzz(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
    dispatch({ type: second ? 'secondTap' : 'tap', cell });
  }, []);
  const onPlacePet = useCallback((cell: number) => dispatch({ type: 'placePet', cell }), []);
  const onStroke = useCallback((type: 'strokeStart' | 'strokeMove', cell: number) => {
    clearTimeout(slideTimer.current);
    sliding.current = true;
    lastTap.current = { cell: -1, time: 0 };
    dispatch({ type, cell });
  }, []);
  const onStrokeEnd = useCallback(() => {
    dispatch({ type: 'strokeEnd' });
    slideTimer.current = setTimeout(() => (sliding.current = false), DOUBLE_TAP_MS);
  }, []);

  return (
    <ScrollView
      style={{ backgroundColor: theme.lawn }}
      alwaysBounceVertical={false}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + space.md }]}>
      <BoardView
        game={game}
        wrong={wrong}
        solved={solved}
        width={width}
        onTouch={onTouch}
        onTap={onTap}
        onPlacePet={onPlacePet}
        onStroke={onStroke}
        onStrokeEnd={onStrokeEnd}
      />

      <View style={styles.panel}>
        {habits.length > 0 && <HabitList habits={habits} />}
        <View accessibilityLiveRegion="polite" style={[styles.message, habitRows > 1 && styles.shortMessage]}>
          {solved ? (
            <>
              <Text style={[styles.title, { color: theme.ink }]}>Everyone is home!</Text>
              <Text style={[styles.body, { color: theme.soft }]}>All {puzzle.size} pets have a garden of their own.</Text>
            </>
          ) : hint ? (
            <Text style={[styles.body, { color: theme.ink }]}>{hint.text}</Text>
          ) : trouble ? (
            <Text style={[styles.body, { color: theme.ink }]}>{trouble}</Text>
          ) : (
            <>
              <Text style={[styles.body, { color: theme.ink }]}>{habits.length > 0 ? HABIT_TEXT[habits[0]].rule : RULES}</Text>
              <Text style={[styles.body, { color: theme.soft }]}>
                {habits.length > 0 ? 'The usual rules still apply too.' : HOW_TO_MARK}
              </Text>
            </>
          )}
        </View>

        <View style={styles.actions}>
          {solved ? (
            <>
              <Button grow label="Play again" onPress={() => dispatch({ type: 'clear' })} />
              <Button grow kind="solid" label={nextLabel} onPress={onNext} />
            </>
          ) : hint ? (
            <>
              <Button grow label="Got it" onPress={() => dispatch({ type: 'closeHint' })} />
              <Button grow kind="solid" label="Do it for me" onPress={() => dispatch({ type: 'applyHint' })} />
            </>
          ) : (
            <>
              <Button grow label="Undo" disabled={game.history.length === 0} onPress={() => dispatch({ type: 'undo' })} />
              <Button grow label="Clear" onPress={() => dispatch({ type: 'clear' })} />
              <Button grow kind="solid" label="Hint" onPress={() => dispatch({ type: 'hint' })} />
            </>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, alignItems: 'center', paddingTop: space.md, gap: space.md },
  panel: { width: '100%', maxWidth: MAX_WIDTH + space.md * 2, paddingHorizontal: space.md, gap: space.md },
  message: { minHeight: 104, gap: space.xs },
  shortMessage: { minHeight: 80 },
  title: { fontFamily: font.bold, fontSize: 26, lineHeight: 34 },
  body: { fontFamily: font.medium, fontSize: 17, lineHeight: 25 },
  actions: { flexDirection: 'row', gap: space.sm },
});
