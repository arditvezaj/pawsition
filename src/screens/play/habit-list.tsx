import { StyleSheet, Text, View } from 'react-native';

import { PetTile } from '@/components/pet-tile';
import { HABIT_TEXT, type Habit } from '@/game/habits';
import { font, space, useTheme } from '@/theme';

/** The special rules on this board, always in view under it. */
export function HabitList({ habits }: { habits: Habit[] }) {
  const theme = useTheme();
  return (
    <View style={styles.list}>
      {habits.map((habit) => (
        <View key={habit} accessible accessibilityLabel={HABIT_TEXT[habit].rule} style={styles.item}>
          <PetTile name={habit} size={36} />
          {habit === 'cat' && <PetTile name="dog" size={36} />}
          <Text style={[styles.text, { color: theme.ink }]}>{HABIT_TEXT[habit].short}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { flexDirection: 'row', flexWrap: 'wrap', rowGap: space.sm },
  item: { width: '50%', flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingRight: space.sm },
  text: { flex: 1, fontFamily: font.bold, fontSize: 15, lineHeight: 19 },
});
