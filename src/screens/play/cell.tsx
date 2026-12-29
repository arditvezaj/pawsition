import { memo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeOut } from 'react-native-reanimated';

import { Pet } from '@/components/pet';
import { Pond } from '@/components/pond';
import { CROSS, PET, type Mark } from '@/game/board';
import { gardenName, petName } from '@/game/names';
import { EASE_OUT, arrive, drop, flash, jump, markMotion, reject, shake } from '@/motion';
import { board } from '@/theme';

type Props = {
  index: number;
  row: number;
  column: number;
  size: number;
  color: number;
  mark: Mark;
  water: boolean;
  wrong: boolean;
  /** What the open hint does with this square. */
  hint: 'focus' | 'cross' | 'pet' | null;
  solved: boolean;
  /** A pet was wrongly placed here, so the cross is red and stays. */
  failed: boolean;
  /** Set when a pet was just turned away here. Changes with every mistake, so the shake replays. */
  missed: number | null;
  /** The board was solved just now, not in an earlier visit. */
  celebrate: boolean;
  /** This pet came home just now, so it drops in and spins. */
  fresh: boolean;
  /** The phone asks for less motion: keep fades, drop movement. */
  reduced: boolean;
  onPress: (index: number) => void;
  onPlacePet: (index: number) => void;
};

/** Screen readers use double tap to activate, so placing a pet gets its own action. */
const PLACE_PET = [{ name: 'placePet', label: 'Place a pet' }];
const BARS = [{ transform: [{ rotate: '45deg' }] }, { transform: [{ rotate: '-45deg' }] }];
const MISS = { animationDuration: 850, animationTimingFunction: EASE_OUT };
/** The cross waits until the pet has left. */
const AFTER_MISS = { transitionDelay: 620 };
const LEAVE = FadeOut.duration(110);

export const Cell = memo(function Cell(props: Props) {
  const { index, row, column, size, color, mark, water, wrong, hint } = props;
  const { solved, failed, missed, celebrate, fresh, reduced, onPress, onPlacePet } = props;
  const [pressed, setPressed] = useState(false);
  const pet = petName(color);
  const content =
    mark === PET
      ? wrong
        ? `${pet}, breaks a rule`
        : pet
      : failed
        ? 'wrong guess'
        : mark === CROSS
          ? 'crossed out'
          : 'empty';
  if (water) {
    return (
      <View
        accessible
        accessibilityLabel={`Row ${row + 1}, column ${column + 1}, water`}
        style={[styles.cell, { width: size, height: size }]}>
        <Pond size={size} />
      </View>
    );
  }
  const crossed = mark === CROSS || hint === 'cross';
  const grow = (shown: boolean) => ({ transform: [{ scale: shown || reduced ? 1 : 0.5 }] });

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Row ${row + 1}, column ${column + 1}, ${gardenName(color)} garden, ${content}`}
      accessibilityActions={PLACE_PET}
      onAccessibilityAction={() => onPlacePet(index)}
      onPress={() => onPress(index)}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      style={[styles.cell, { width: size, height: size }]}>
      <Animated.View
        style={[styles.shade, markMotion, { opacity: hint === 'cross' ? 0.58 : pressed ? 0.14 : 0 }]}
      />
      <Animated.View
        style={[
          styles.cross,
          markMotion,
          missed !== null && AFTER_MISS,
          { opacity: !crossed ? 0 : solved ? (failed ? 0.7 : 0.35) : 1 },
          grow(crossed),
        ]}>
        {failed && (
          <View
            style={[styles.failed, { width: size * 0.74, height: size * 0.74, borderRadius: size * 0.2 }]}
          />
        )}
        {BARS.map((bar, i) => (
          <View
            key={i}
            style={[
              styles.bar,
              bar,
              failed && styles.bold,
              {
                width: size * (failed ? 0.5 : 0.4),
                backgroundColor: failed ? board.wrong : hint === 'cross' ? board.hint : board.cross,
              },
            ]}
          />
        ))}
      </Animated.View>
      {(mark === PET || hint === 'pet') && (
        <Animated.View
          exiting={LEAVE}
          style={
            !reduced && {
              animationName: fresh ? drop : arrive,
              animationDuration: fresh ? 560 : 280,
              animationTimingFunction: EASE_OUT,
            }
          }>
          <Animated.View
            style={[
              !reduced && {
                animationName: celebrate ? jump : wrong ? shake : 'none',
                animationDuration: celebrate ? 700 : 320,
                // The last pet finishes its spin before everyone jumps.
                animationDelay: celebrate ? 700 + (row + column) * 60 : 0,
                animationIterationCount: celebrate ? 2 : 1,
                animationTimingFunction: 'ease-in-out',
              },
              hint === 'pet' && styles.ghost,
            ]}>
            <View style={[styles.shadow, { width: size * 0.5, height: size * 0.12, bottom: -size * 0.02 }]} />
            <Pet
              name={pet}
              size={size * 0.86}
              happy={solved && !fresh}
              blinks={reduced || solved ? undefined : index}
              spin={fresh && !reduced}
            />
          </Animated.View>
        </Animated.View>
      )}
      <Animated.View
        style={[
          styles.ring,
          markMotion,
          { borderColor: wrong ? board.wrong : board.hint, borderRadius: size * 0.2 },
          {
            opacity: wrong || hint === 'focus' ? 1 : 0,
            transform: [{ scale: wrong || hint === 'focus' || reduced ? 1 : 1.15 }],
          },
        ]}
      />
      {missed !== null && (
        <View key={missed} style={styles.cross}>
          <Animated.View style={[styles.gone, MISS, { animationName: reduced ? flash : reject }]}>
            <Pet name={pet} size={size * 0.86} />
          </Animated.View>
          <Animated.View
            style={[
              styles.ring,
              styles.gone,
              MISS,
              { animationName: flash, borderColor: board.wrong, borderRadius: size * 0.2 },
            ]}
          />
        </View>
      )}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  cell: { alignItems: 'center', justifyContent: 'center' },
  shade: { ...StyleSheet.absoluteFill, margin: 4, borderRadius: 12, backgroundColor: board.ink },
  shadow: {
    position: 'absolute',
    alignSelf: 'center',
    borderRadius: 99,
    backgroundColor: 'rgba(34, 48, 74, 0.2)',
  },
  cross: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  gone: { opacity: 0 },
  failed: { position: 'absolute', backgroundColor: 'rgba(255, 255, 255, 0.82)' },
  bar: { position: 'absolute', height: 5, borderRadius: 2.5 },
  bold: { height: 7, borderRadius: 3.5 },
  ghost: { opacity: 0.55 },
  ring: { ...StyleSheet.absoluteFill, margin: 3, borderWidth: 4, pointerEvents: 'none' },
});
