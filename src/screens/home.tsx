import { Link, router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Pet } from '@/components/pet';
import { PetTile } from '@/components/pet-tile';
import { classicSections, habitSections, levels, surpriseId } from '@/game/catalog';
import { dailySize, dateKey, streak } from '@/game/daily';
import { HABIT_TEXT } from '@/game/habits';
import { petName } from '@/game/names';
import { loadSolved } from '@/storage';
import { MAX_WIDTH, board, font, space, useTheme } from '@/theme';

export function Home() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [solved, setSolved] = useState(loadSolved);
  const [today, setToday] = useState(() => new Date());

  useFocusEffect(
    useCallback(() => {
      setSolved(loadSolved());
      setToday(new Date());
    }, []),
  );

  const key = dateKey(today);
  const dailyId = `daily-${key}`;
  const dailyDone = solved.has(dailyId);
  const days = streak((k) => solved.has(`daily-${k}`), today);
  const nextLevel = levels.findIndex((_, i) => !solved.has(String(i + 1))) + 1;

  return (
    <ScrollView
      style={{ backgroundColor: theme.lawn }}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + space.lg, paddingBottom: insets.bottom + space.lg }]}>
      <View>
        <Text accessibilityRole="header" style={[styles.name, { color: theme.ink }]}>
          Pawsition
        </Text>
        <Text style={[styles.body, { color: theme.soft }]}>Find every pet a garden of its own.</Text>
      </View>

      <View style={[styles.today, { backgroundColor: theme.card, borderColor: theme.line }]}>
        <View style={styles.pets}>
          {[2, 1, 4, 7].map((color) => (
            <View key={color} style={[styles.petTile, { backgroundColor: board.gardens[color] }]}>
              <Pet name={petName(color)} size={48} />
            </View>
          ))}
        </View>
        <View>
          <Text accessibilityRole="header" style={[styles.heading, { color: theme.ink }]}>
            {today.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}
          </Text>
          <Text style={[styles.body, { color: theme.soft }]}>
            {dailyDone ? 'Solved. A new puzzle arrives tomorrow.' : `Today’s puzzle has ${dailySize(key)} pets.`}
            {days > 0 && ` Streak: ${days} ${days === 1 ? 'day' : 'days'}.`}
          </Text>
        </View>
        <Button
          kind={dailyDone ? 'plain' : 'solid'}
          label={dailyDone ? 'See today’s puzzle' : 'Play today’s puzzle'}
          onPress={() => router.push(`/play/${dailyId}`)}
        />
      </View>

      {classicSections.map(({ size, ids }) => (
        <View key={size} style={styles.group}>
          <Text accessibilityRole="header" style={[styles.heading, { color: theme.ink }]}>
            {size} pets
          </Text>
          <LevelRow ids={ids} solved={solved} nextLevel={nextLevel} />
        </View>
      ))}

      <View>
        <Text accessibilityRole="header" style={[styles.title, { color: theme.ink }]}>
          Pet habits
        </Text>
        <Text style={[styles.body, { color: theme.soft }]}>Some pets are fussy. Meet them one at a time.</Text>
      </View>
      {habitSections.map(({ habit, ids }) => (
        <View key={habit} style={styles.group}>
          <View style={styles.habit}>
            <PetTile name={habit} size={48} />
            {habit === 'cat' && <PetTile name="dog" size={48} />}
            <Text accessibilityRole="header" style={[styles.habitRule, { color: theme.ink }]}>
              {HABIT_TEXT[habit].rule}
            </Text>
          </View>
          <LevelRow ids={ids} solved={solved} nextLevel={nextLevel} />
        </View>
      ))}

      <Button label="Surprise puzzle" onPress={() => router.push(`/play/${surpriseId()}`)} />
    </ScrollView>
  );
}

function LevelRow({ ids, solved, nextLevel }: { ids: number[]; solved: Set<string>; nextLevel: number }) {
  const theme = useTheme();
  return (
    <View style={styles.levels}>
      {ids.map((level) => {
        const id = String(level);
        const done = solved.has(id);
        const color = (level - 1) % board.gardens.length;
        return (
          <Link key={id} href={`/play/${id}`} asChild>
            <Pressable
              accessibilityLabel={`Level ${id}${done ? ', solved' : ''}`}
              style={StyleSheet.flatten([
                styles.level,
                {
                  backgroundColor: done ? board.gardens[color] : theme.card,
                  borderColor: level === nextLevel ? theme.action : done ? board.gardens[color] : theme.line,
                },
              ])}>
              {done ? (
                <Pet name={petName(color)} size={36} />
              ) : (
                <Text style={[styles.number, { color: theme.ink }]}>{id}</Text>
              )}
            </Pressable>
          </Link>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    width: '100%',
    maxWidth: MAX_WIDTH + space.md * 2,
    alignSelf: 'center',
    paddingHorizontal: space.md,
    gap: space.lg,
  },
  name: { fontFamily: font.bold, fontSize: 44, lineHeight: 56 },
  title: { fontFamily: font.bold, fontSize: 30, lineHeight: 40 },
  habit: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  habitRule: { flex: 1, fontFamily: font.bold, fontSize: 17, lineHeight: 23 },
  heading: { fontFamily: font.bold, fontSize: 21, lineHeight: 30 },
  body: { fontFamily: font.medium, fontSize: 17, lineHeight: 25 },
  today: { borderWidth: 2, borderRadius: 20, padding: space.md, gap: space.md },
  pets: { flexDirection: 'row', borderRadius: 12, overflow: 'hidden' },
  petTile: { flex: 1, height: 72, alignItems: 'center', justifyContent: 'center' },
  group: { gap: space.sm },
  levels: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  level: { width: 48, height: 48, borderRadius: 14, borderWidth: 3, alignItems: 'center', justifyContent: 'center' },
  number: { fontFamily: font.bold, fontSize: 21, lineHeight: 28 },
});
