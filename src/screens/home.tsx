import { Image } from 'expo-image';
import { Link, router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Backdrop } from '@/components/backdrop';
import { Icon } from '@/components/icon';
import { IconButton } from '@/components/icon-button';
import { Pet } from '@/components/pet';
import { PetTile } from '@/components/pet-tile';
import { GARDEN } from '@/components/pictures';
import { SoundButton } from '@/components/sound-button';
import { classicSections, habitSections, levels, prepare, surpriseId } from '@/game/catalog';
import { dateKey, streak } from '@/game/daily';
import { HABIT_TEXT } from '@/game/habits';
import { petName } from '@/game/names';
import { loadSolved } from '@/storage';
import { EASE_OUT, arrive, pressMotion } from '@/motion';
import { MAX_WIDTH, board, font, space, useTheme } from '@/theme';

export function Home() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [solved, setSolved] = useState(loadSolved);
  const [today, setToday] = useState(() => new Date());
  const [nextSurprise, setNextSurprise] = useState(surpriseId);

  useFocusEffect(
    useCallback(() => {
      setSolved(loadSolved());
      const now = new Date();
      setToday(now);
      const surprise = surpriseId();
      setNextSurprise(surprise);
      const stops = [prepare(`daily-${dateKey(now)}`), prepare(surprise)];
      return () => stops.forEach((stop) => stop());
    }, []),
  );

  const key = dateKey(today);
  const dailyId = `daily-${key}`;
  const dailyDone = solved.has(dailyId);
  const days = streak((k) => solved.has(`daily-${k}`), today);
  const reduced = useReducedMotion();
  const card = { backgroundColor: theme.card, borderBottomColor: theme.cardEdge };
  const nextLevel = levels.findIndex((_, i) => !solved.has(String(i + 1))) + 1;

  const solvedLevels = levels.filter((_, i) => solved.has(String(i + 1))).length;
  const upNext = nextLevel || 1;

  return (
    <View style={styles.screen}>
      <Backdrop />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + space.sm, paddingBottom: insets.bottom + space.lg },
        ]}>
        <View style={styles.bar}>
          <View accessible accessibilityLabel={`Daily streak: ${days}`} style={[styles.streak, card]}>
            <Icon name="flame" size={30} />
            <Text style={[styles.heading, { color: theme.ink }]}>{days}</Text>
          </View>
          <SoundButton />
        </View>

        <View>
          <Text accessibilityRole="header" style={[styles.name, { color: theme.ink }]}>
            Pawsition
          </Text>
          <Text style={[styles.body, styles.centre, { color: theme.soft }]}>
            Find every pet a garden of its own.
          </Text>
          <Animated.View
            style={
              !reduced && { animationName: arrive, animationDuration: 420, animationTimingFunction: EASE_OUT }
            }>
            <Image source={GARDEN} style={styles.garden} accessible={false} />
          </Animated.View>
        </View>

        <View style={styles.actions}>
          <IconButton
            icon="calendar"
            tint="coral"
            label={dailyDone ? 'Today: done' : 'Today'}
            onPress={() => router.push(`/play/${dailyId}`)}
          />
          <IconButton
            icon="next"
            tint="green"
            label={`Level ${upNext}`}
            onPress={() => router.push(`/play/${upNext}`)}
          />
          <IconButton
            icon="gift"
            tint="purple"
            label="Surprise"
            onPress={() => router.push(`/play/${nextSurprise}`)}
          />
        </View>

        <View style={[styles.sheet, card]}>
          <View style={styles.between}>
            <Text accessibilityRole="header" style={[styles.title, { color: theme.ink }]}>
              Levels
            </Text>
            <Text style={[styles.heading, { color: theme.soft }]}>
              {solvedLevels}/{levels.length}
            </Text>
          </View>
          <View style={[styles.track, { backgroundColor: theme.track }]}>
            <View
              style={[
                styles.fill,
                { width: `${(solvedLevels / levels.length) * 100}%`, backgroundColor: theme.action },
              ]}
            />
          </View>
          {classicSections.map(({ size, ids }) => (
            <View key={size} style={styles.group}>
              <Heading text={`${size} pets`} ids={ids} solved={solved} />
              <LevelRow ids={ids} solved={solved} nextLevel={nextLevel} />
            </View>
          ))}
        </View>

        <View style={[styles.sheet, card]}>
          <View>
            <Text accessibilityRole="header" style={[styles.title, { color: theme.ink }]}>
              Pet habits
            </Text>
            <Text style={[styles.body, { color: theme.soft }]}>
              Some pets are fussy. Meet them one at a time.
            </Text>
          </View>
          {habitSections.map(({ habit, ids }) => (
            <View key={habit} style={styles.group}>
              <View style={styles.habit}>
                <PetTile name={habit} size={52} />
                {habit === 'cat' && <PetTile name="dog" size={52} />}
                <View style={styles.rule}>
                  <Heading text={HABIT_TEXT[habit].rule} ids={ids} solved={solved} small />
                </View>
              </View>
              <LevelRow ids={ids} solved={solved} nextLevel={nextLevel} />
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

/** A section title with how much of it is solved, such as 2/3. */
function Heading({
  text,
  ids,
  solved,
  small,
}: {
  text: string;
  ids: number[];
  solved: Set<string>;
  small?: boolean;
}) {
  const theme = useTheme();
  const done = ids.filter((id) => solved.has(String(id))).length;
  const complete = done === ids.length;
  return (
    <View style={styles.between}>
      <Text
        accessibilityRole="header"
        style={[small ? styles.small : styles.heading, styles.shrink, { color: theme.ink }]}>
        {text}
      </Text>
      <View accessible accessibilityLabel={`${done} of ${ids.length} solved`} style={styles.count}>
        {complete && <Icon name="star" size={22} />}
        <Text style={[styles.heading, { color: complete ? theme.action : theme.soft }]}>
          {done}/{ids.length}
        </Text>
      </View>
    </View>
  );
}

function LevelRow({ ids, solved, nextLevel }: { ids: number[]; solved: Set<string>; nextLevel: number }) {
  return (
    <View style={styles.levels}>
      {ids.map((level) => (
        <LevelTile key={level} level={level} done={solved.has(String(level))} next={level === nextLevel} />
      ))}
    </View>
  );
}

function LevelTile({ level, done, next }: { level: number; done: boolean; next: boolean }) {
  const theme = useTheme();
  const [pressed, setPressed] = useState(false);
  const color = (level - 1) % board.gardens.length;
  return (
    <Link href={`/play/${level}`} asChild>
      <Pressable
        accessibilityLabel={`Level ${level}${done ? ', solved' : ''}`}
        onPressIn={() => setPressed(true)}
        onPressOut={() => setPressed(false)}>
        <Animated.View
          style={[
            styles.level,
            pressMotion,
            {
              backgroundColor: done ? board.gardens[color] : next ? theme.action : theme.track,
              borderBottomColor: done ? board.edges[color] : next ? theme.actionEdge : theme.cardEdge,
              transform: [{ scale: pressed ? 0.92 : 1 }],
            },
          ]}>
          {done ? (
            <Pet name={petName(color)} size={44} happy />
          ) : (
            <Text style={[styles.number, { color: next ? theme.onAction : theme.ink }]}>{level}</Text>
          )}
        </Animated.View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: {
    width: '100%',
    maxWidth: MAX_WIDTH + space.md * 2,
    alignSelf: 'center',
    paddingHorizontal: space.md,
    gap: space.md,
  },
  bar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  streak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 52,
    borderRadius: 26,
    borderBottomWidth: 3,
    paddingLeft: 10,
    paddingRight: 18,
  },
  name: { fontFamily: font.bold, fontSize: 52, lineHeight: 62, textAlign: 'center' },
  centre: { textAlign: 'center' },
  garden: { width: '100%', aspectRatio: 1200 / 624, marginTop: space.sm },
  actions: { flexDirection: 'row', justifyContent: 'center', gap: space.sm + 4 },
  sheet: { borderRadius: 28, borderBottomWidth: 4, padding: space.md, gap: space.md, marginTop: space.xs },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  count: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  track: { height: 14, borderRadius: 7, overflow: 'hidden', marginTop: -space.sm },
  fill: { height: '100%', borderRadius: 7 },
  title: { fontFamily: font.bold, fontSize: 28, lineHeight: 36 },
  heading: { fontFamily: font.bold, fontSize: 21, lineHeight: 30, fontVariant: ['tabular-nums'] },
  small: { fontFamily: font.bold, fontSize: 17, lineHeight: 22 },
  shrink: { flexShrink: 1 },
  body: { fontFamily: font.medium, fontSize: 17, lineHeight: 25 },
  habit: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  rule: { flex: 1 },
  group: { gap: space.sm },
  levels: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  level: {
    width: 55,
    height: 57,
    borderRadius: 18,
    borderBottomWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  number: { fontFamily: font.bold, fontSize: 23, lineHeight: 30 },
});
