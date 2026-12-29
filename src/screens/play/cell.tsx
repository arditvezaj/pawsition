import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { cubicBezier, useReducedMotion } from 'react-native-reanimated';

import { Pet } from '@/components/pet';
import { Pond } from '@/components/pond';
import { CROSS, PET, type Mark } from '@/game/board';
import { gardenName, petName } from '@/game/names';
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
  celebrate: boolean;
  onPress: (index: number) => void;
  onPlacePet: (index: number) => void;
};

/** Screen readers use double tap to activate, so placing a pet gets its own action. */
const PLACE_PET = [{ name: 'placePet', label: 'Place a pet' }];
const EASE_OUT = cubicBezier(0.23, 1, 0.32, 1);
const settle = { from: { opacity: 0, transform: [{ scale: 0.9 }] } };
const hop = {
  '0%': { transform: [{ translateY: '0%' }] },
  '40%': { transform: [{ translateY: '-22%' }] },
  '100%': { transform: [{ translateY: '0%' }] },
};

export const Cell = memo(function Cell(props: Props) {
  const { index, row, column, size, color, mark, water, wrong, hint, celebrate, onPress, onPlacePet } = props;
  const reduced = useReducedMotion();
  const pet = petName(color);
  const content = mark === PET ? (wrong ? `${pet}, breaks a rule` : pet) : mark === CROSS ? 'crossed out' : 'empty';
  if (water) {
    return (
      <View
        accessible
        accessibilityLabel={`Row ${row + 1}, column ${column + 1}, water`}
        style={[styles.cell, { width: size, height: size, backgroundColor: board.gardens[color] }]}>
        <Pond size={size} />
      </View>
    );
  }
  const showCross = mark === CROSS || hint === 'cross';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Row ${row + 1}, column ${column + 1}, ${gardenName(color)} garden, ${content}`}
      accessibilityActions={PLACE_PET}
      onAccessibilityAction={() => onPlacePet(index)}
      onPress={() => onPress(index)}
      style={[styles.cell, { width: size, height: size, backgroundColor: board.gardens[color] }]}>
      {showCross && (
        <View style={[styles.cross, hint === 'cross' && [styles.suggested, { width: size, height: size }]]}>
          {['45deg', '-45deg'].map((rotate) => (
            <View
              key={rotate}
              style={[
                styles.bar,
                rotate === '-45deg' && styles.over,
                { width: size * 0.4, backgroundColor: hint === 'cross' ? board.hint : board.cross, transform: [{ rotate }] },
              ]}
            />
          ))}
        </View>
      )}
      {(mark === PET || hint === 'pet') && (
        <Animated.View
          style={[
            !reduced && {
              animationName: celebrate ? hop : settle,
              animationDuration: celebrate ? 420 : 140,
              animationDelay: celebrate ? row * 60 : 0,
              animationTimingFunction: EASE_OUT,
            },
            hint === 'pet' && styles.ghost,
          ]}>
          <Pet name={pet} size={size * 0.8} />
        </Animated.View>
      )}
      {(wrong || hint === 'focus') && (
        <View
          style={[
            styles.ring,
            { borderColor: wrong ? board.wrong : board.hint, borderRadius: size * 0.2 },
          ]}
        />
      )}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  cell: { alignItems: 'center', justifyContent: 'center' },
  bar: { height: 4, borderRadius: 2 },
  over: { position: 'absolute' },
  cross: { alignItems: 'center', justifyContent: 'center' },
  suggested: { backgroundColor: board.shade },
  ghost: { opacity: 0.55 },
  ring: { ...StyleSheet.absoluteFill, margin: 3, borderWidth: 4, pointerEvents: 'none' },
});
