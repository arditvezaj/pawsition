import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useReducer, useRef } from 'react';
import { AppState, Platform, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Backdrop } from '@/components/backdrop';
import { IconButton } from '@/components/icon-button';
import { RoundButton } from '@/components/round-button';
import { SoundButton } from '@/components/sound-button';
import { CROSS, conflicts, gameReducer, isSolved, newGame, petsHome, problem } from '@/game/board';
import { HABIT_TEXT, petAt } from '@/game/habits';
import { noHintsText } from '@/game/help';
import { petName } from '@/game/names';
import { earnedText, progressText, winTitle } from '@/game/praise';
import type { Puzzle } from '@/game/puzzle';
import { loadBoard, saveBoard, saveSolved } from '@/storage';
import { playFound, playSound, readyPuzzle } from '@/sound';
import { MAX_WIDTH, font, space, useTheme } from '@/theme';

import { BoardView } from './board-view';
import { Confetti } from './confetti';
import { HabitList } from './habit-list';
import { Parade } from './parade';
import { Progress } from './progress';

type Props = {
  id: string;
  title: string;
  puzzle: Puzzle;
  /** Surprise puzzles are one-offs, so they are not kept. */
  keep: boolean;
  nextLabel: string;
  onNext: () => void;
  onHome: () => void;
};

const DOUBLE_TAP_MS = 350;
const SAVE_AFTER_MS = 300;
const WIN_SOUND_AFTER_MS = 480;
const RULES = 'One pet in every row, column and garden. Pets never touch, not even at the corners.';
const HOW_TO_MARK = 'Tap for a cross, double-tap for a pet. Slide to cross out several.';

const buzz = (run: () => Promise<void>) => {
  if (Platform.OS !== 'web') void run();
};

export function Play({ id, title, puzzle, keep, nextLabel, onNext, onHome }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const [game, dispatch] = useReducer(gameReducer, null, () => {
    const saved = keep ? loadBoard(id) : null;
    return newGame(puzzle, saved?.cells, saved?.hearts, saved?.misses, saved?.help);
  });

  const { cells, hint, help, outOfHints, hearts, miss, misses, found } = game;
  const lost = hearts <= 0;
  const solved = isSolved(puzzle, cells);
  /** Solved just now. Opening a puzzle solved earlier shows it without the party. */
  const celebrate = solved && game.history.length > 0;
  const reduced = useReducedMotion();
  const home = petsHome(puzzle, cells);
  const wrong = conflicts(puzzle, cells);
  const trouble = problem(puzzle, cells);
  const habits = puzzle.habits ?? [];
  const habitRows = Math.ceil(habits.length / 2);
  /** Very short phones get smaller buttons, so everything fits without scrolling. */
  const compact = window.height < 700;
  const width = Math.min(
    window.width - space.md * 2,
    MAX_WIDTH,
    Math.max(256, window.height - insets.top - insets.bottom - (compact ? 342 : 382) - habitRows * 46),
  );

  const pendingSave = useRef<(() => void) | null>(null);
  const flushSave = useCallback(() => {
    pendingSave.current?.();
    pendingSave.current = null;
  }, []);

  useEffect(() => {
    if (!keep) return;
    const save = () => saveBoard(id, { cells, hearts, misses, help });
    if (solved) {
      pendingSave.current = null;
      saveSolved(id);
      save();
      return;
    }
    // Writing to storage on every square of a slide would make it stutter, so wait for a pause.
    pendingSave.current = save;
    const timer = setTimeout(flushSave, SAVE_AFTER_MS);
    return () => clearTimeout(timer);
  }, [id, keep, cells, hearts, misses, help, solved, flushSave]);

  useEffect(() => {
    // Leaving the puzzle or the app saves straight away.
    const subscription = AppState.addEventListener('change', flushSave);
    return () => {
      subscription.remove();
      flushSave();
    };
  }, [flushSave]);

  useEffect(() => readyPuzzle(puzzle.colors.map(petName)), [puzzle]);

  useEffect(() => {
    if (!found) return;
    playFound(petAt(puzzle, found.cell), found.count);
    buzz(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium));
  }, [found, puzzle]);

  useEffect(() => {
    if (!celebrate) return;
    const timer = setTimeout(() => {
      playSound('win');
      buzz(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
    }, WIN_SOUND_AFTER_MS);
    return () => clearTimeout(timer);
  }, [celebrate]);

  useEffect(() => {
    if (!miss) return;
    playSound(lost ? 'lost' : 'miss');
    buzz(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error));
  }, [miss, lost]);

  useEffect(() => {
    if (hint) playSound('hint');
    else if (outOfHints) playSound('empty');
  }, [hint, outOfHints]);

  /** Marks tick softly, whether tapped or drawn. */
  const crosses = cells.filter((m) => m === CROSS).length;
  const marking = useRef(false);
  const lastCrosses = useRef(crosses);
  useEffect(() => {
    const change = crosses - lastCrosses.current;
    lastCrosses.current = crosses;
    if (change === 0 || !marking.current) return;
    marking.current = false;
    playSound(change > 0 ? 'cross' : 'erase');
  }, [crosses]);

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
    marking.current = !second;
    if (!second) buzz(Haptics.selectionAsync);
    dispatch({ type: second ? 'secondTap' : 'tap', cell });
  }, []);
  const onPlacePet = useCallback((cell: number) => dispatch({ type: 'placePet', cell }), []);
  const onStroke = useCallback((type: 'strokeStart' | 'strokeMove', cell: number) => {
    clearTimeout(slideTimer.current);
    sliding.current = true;
    lastTap.current = { cell: -1, time: 0 };
    marking.current = true;
    buzz(Haptics.selectionAsync);
    dispatch({ type, cell });
  }, []);
  const onStrokeEnd = useCallback(() => {
    dispatch({ type: 'strokeEnd' });
    slideTimer.current = setTimeout(() => (sliding.current = false), DOUBLE_TAP_MS);
  }, []);

  const message = solved
    ? 'solved'
    : lost
      ? 'lost'
      : (hint?.text ??
        miss?.text ??
        trouble ??
        (outOfHints ? noHintsText(help, puzzle.size - home) : null) ??
        (found
          ? (found.earnedHint ? earnedText : progressText)(petAt(puzzle, found.cell), puzzle.size - home)
          : null));

  return (
    <View style={styles.screen}>
      <Backdrop />
      <ScrollView
        alwaysBounceVertical={false}
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + space.sm, paddingBottom: insets.bottom + space.md },
        ]}>
        <View style={styles.bar}>
          <RoundButton icon="home" label="Home" onPress={onHome} />
          <Text accessibilityRole="header" numberOfLines={1} style={[styles.name, { color: theme.ink }]}>
            {title}
          </Text>
          <SoundButton />
        </View>

        <View style={styles.wide}>
          <Progress puzzle={puzzle} cells={cells} found={home} hearts={hearts} reduced={reduced} />
        </View>

        <View>
          <BoardView
            game={game}
            wrong={wrong}
            solved={solved}
            locked={solved || lost}
            celebrate={celebrate}
            width={width}
            onTouch={onTouch}
            onTap={onTap}
            onPlacePet={onPlacePet}
            onStroke={onStroke}
            onStrokeEnd={onStrokeEnd}
          />
          {celebrate && !reduced && <Confetti />}
        </View>

        <View style={[styles.wide, styles.panel]}>
          {habits.length > 0 && !solved && <HabitList habits={habits} />}
          <View accessibilityLiveRegion="polite" style={[styles.message, compact && styles.shortMessage]}>
            <Animated.View
              key={message ?? 'rules'}
              entering={celebrate && !reduced ? FadeInDown.duration(360).delay(700) : FadeIn.duration(180)}>
              {solved ? (
                <>
                  <Parade
                    pets={puzzle.solution.map((cell) => petAt(puzzle, cell))}
                    width={Math.min(window.width - space.md * 2, MAX_WIDTH)}
                    reduced={reduced}
                  />
                  <Text style={[styles.title, { color: theme.ink }]}>{winTitle(hearts)}</Text>
                  <Text style={[styles.body, { color: theme.soft }]}>
                    All {puzzle.size} pets are home, with {hearts} of 3 hearts left.
                  </Text>
                </>
              ) : lost ? (
                <>
                  <Text style={[styles.title, { color: theme.ink }]}>So close!</Text>
                  <Text style={[styles.body, { color: theme.soft }]}>
                    You’re out of hearts. Start again with three new ones.
                  </Text>
                </>
              ) : message ? (
                <Text style={[styles.body, { color: theme.ink }]}>{message}</Text>
              ) : (
                <>
                  <Text style={[styles.body, { color: theme.ink }]}>
                    {habits.length > 0 ? HABIT_TEXT[habits[0]].rule : RULES}
                  </Text>
                  <Text style={[styles.body, { color: theme.soft }]}>
                    {habits.length > 0 ? 'The usual rules still apply too.' : HOW_TO_MARK}
                  </Text>
                </>
              )}
            </Animated.View>
          </View>

          <Animated.View
            key={solved ? 'solved' : lost ? 'lost' : hint ? 'hint' : 'play'}
            entering={FadeIn.duration(140)}
            style={styles.actions}>
            {solved ? (
              <>
                <IconButton
                  compact={compact}
                  icon="restart"
                  tint="blue"
                  sound="sweep"
                  label="Play again"
                  onPress={() => dispatch({ type: 'restart' })}
                />
                <IconButton
                  compact={compact}
                  icon="next"
                  tint="green"
                  sound="open"
                  label={nextLabel}
                  onPress={onNext}
                />
              </>
            ) : lost ? (
              <>
                <IconButton compact={compact} icon="home" tint="coral" label="Home" onPress={onHome} />
                <IconButton
                  compact={compact}
                  icon="restart"
                  tint="green"
                  sound="sweep"
                  label="Restart"
                  onPress={() => dispatch({ type: 'restart' })}
                />
              </>
            ) : hint ? (
              <>
                <IconButton
                  compact={compact}
                  icon="done"
                  tint="green"
                  label="Got it"
                  onPress={() => dispatch({ type: 'closeHint' })}
                />
                <IconButton
                  compact={compact}
                  icon="wand"
                  tint="purple"
                  label="Do it for me"
                  onPress={() => dispatch({ type: 'applyHint' })}
                />
              </>
            ) : (
              <>
                <IconButton
                  compact={compact}
                  icon="undo"
                  tint="blue"
                  sound="undo"
                  label="Undo"
                  disabled={game.history.length === 0}
                  onPress={() => dispatch({ type: 'undo' })}
                />
                <IconButton
                  compact={compact}
                  icon="clear"
                  tint="pink"
                  sound="sweep"
                  label="Clear"
                  onPress={() => dispatch({ type: 'clear' })}
                />
                <IconButton
                  compact={compact}
                  sound={null}
                  icon="hint"
                  tint="yellow"
                  label={`Hint ${help.left}/${help.max}`}
                  spoken={`Hint, ${help.left} of ${help.max} left`}
                  faded={help.left === 0}
                  onPress={() => dispatch({ type: 'hint' })}
                />
              </>
            )}
          </Animated.View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { flexGrow: 1, alignItems: 'center', gap: space.sm + 4, paddingHorizontal: space.md },
  wide: { width: '100%', maxWidth: MAX_WIDTH },
  bar: { width: '100%', maxWidth: MAX_WIDTH, flexDirection: 'row', alignItems: 'center', gap: space.sm },
  name: { flex: 1, fontFamily: font.bold, fontSize: 25, lineHeight: 34, textAlign: 'center' },
  panel: { gap: space.sm + 4 },

  message: { minHeight: 78, justifyContent: 'center' },
  shortMessage: { minHeight: 48 },
  title: { fontFamily: font.bold, fontSize: 28, lineHeight: 36, textAlign: 'center' },
  body: { fontFamily: font.medium, fontSize: 17, lineHeight: 24, textAlign: 'center' },
  actions: { flexDirection: 'row', justifyContent: 'center', gap: space.sm + 4 },
});
