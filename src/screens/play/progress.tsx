import { StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { Pet } from '@/components/pet';
import { MAX_HEARTS, PET, type Mark } from '@/game/board';
import { petAt } from '@/game/habits';
import type { Puzzle } from '@/game/puzzle';
import { EASE_OUT, markMotion, pop } from '@/motion';
import { font, space, useTheme } from '@/theme';

type Props = { puzzle: Puzzle; cells: Mark[]; found: number; hearts: number; reduced: boolean };

/** Who is home, how many, and how many hearts are left. */
export function Progress({ puzzle, cells, found, hearts, reduced }: Props) {
  const theme = useTheme();
  const card = [styles.card, { backgroundColor: theme.card, borderBottomColor: theme.cardEdge }];
  const face = puzzle.size > 6 ? 22 : 27;
  return (
    <View style={styles.row}>
      <View
        accessible
        accessibilityLabel={`${found} of ${puzzle.size} pets found`}
        style={[card, styles.pets]}>
        <View style={styles.faces}>
          {puzzle.solution.map((cell) => {
            const home = cells[cell] === PET;
            return (
              <Animated.View
                key={cell}
                style={[
                  markMotion,
                  { opacity: home ? 1 : 0.28, transform: [{ scale: home || reduced ? 1 : 0.82 }] },
                ]}>
                <Pet name={petAt(puzzle, cell)} size={face} happy={home} />
              </Animated.View>
            );
          })}
        </View>
        <Count value={found} total={puzzle.size} reduced={reduced} />
      </View>
      <View accessible accessibilityLabel={`${hearts} of ${MAX_HEARTS} hearts left`} style={card}>
        <Icon name={hearts > 0 ? 'heart' : 'heartLost'} size={30} />
        <Count value={hearts} total={MAX_HEARTS} reduced={reduced} />
      </View>
    </View>
  );
}

/** "2/6". The number jumps when it changes. */
function Count({ value, total, reduced }: { value: number; total: number; reduced: boolean }) {
  const theme = useTheme();
  return (
    <Animated.View
      key={value}
      style={!reduced && { animationName: pop, animationDuration: 360, animationTimingFunction: EASE_OUT }}>
      <Text style={[styles.count, { color: theme.ink }]}>
        {value}
        <Text style={{ color: theme.soft }}>/{total}</Text>
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.sm, width: '100%' },
  card: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 20,
    borderBottomWidth: 3,
    paddingHorizontal: 12,
  },
  pets: { flex: 1, justifyContent: 'space-between' },
  faces: { flexDirection: 'row', gap: 1 },
  count: { fontFamily: font.bold, fontSize: 22, lineHeight: 30, fontVariant: ['tabular-nums'] },
});
