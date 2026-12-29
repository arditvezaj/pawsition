import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Backdrop } from '@/components/backdrop';
import { Icon } from '@/components/icon';
import { IconButton } from '@/components/icon-button';
import { SoundButton } from '@/components/sound-button';
import { prepare, surpriseId } from '@/game/catalog';
import { dateKey, streak } from '@/game/daily';
import { DIFFICULTIES, currentPlace } from '@/game/difficulty';
import { EASE_OUT, arrive } from '@/motion';
import { playSound } from '@/sound';
import { loadDifficulty, loadSolved, saveDifficulty } from '@/storage';
import { MAX_WIDTH, font, space, useTheme } from '@/theme';

import { DifficultySlider } from './difficulty-slider';
import { Garden } from './garden';
import { LevelCard } from './level-card';

export function Home() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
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
  /** Short phones get a smaller scene, so the slider and buttons fit without scrolling. */
  const short = window.height - insets.top - insets.bottom < 740;

  const [difficulty, setDifficulty] = useState(() => (DIFFICULTIES[loadDifficulty()] ? loadDifficulty() : 0));
  const choose = (value: number) => {
    setDifficulty(value);
    saveDifficulty(value);
  };
  const { name, ids } = DIFFICULTIES[difficulty];
  const place = currentPlace(difficulty, solved);
  const harder = DIFFICULTIES[difficulty + 1];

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
          <Text accessibilityRole="header" numberOfLines={1} style={[styles.name, { color: theme.ink }]}>
            Pawsition
          </Text>
          <SoundButton />
        </View>

        <Animated.View
          style={
            !reduced && { animationName: arrive, animationDuration: 420, animationTimingFunction: EASE_OUT }
          }>
          <Garden style={short && styles.smallGarden} />
        </Animated.View>

        <View style={[styles.sheet, card]}>
          <LevelCard
            difficulty={difficulty}
            solved={solved}
            reduced={reduced}
            onOpen={(level) => {
              playSound('open');
              router.push(`/play/${level}`);
            }}
          />
          <DifficultySlider value={difficulty} solved={solved} onChange={choose} />
        </View>

        <View style={styles.actions}>
          <IconButton
            icon="calendar"
            tint="coral"
            sound="open"
            label={dailyDone ? 'Today: done' : 'Today'}
            onPress={() => router.push(`/play/${dailyId}`)}
          />
          {place !== null ? (
            <IconButton
              icon="next"
              tint="green"
              sound="open"
              label={`Play ${name} ${place + 1}`}
              onPress={() => router.push(`/play/${ids[place]}`)}
            />
          ) : harder ? (
            <IconButton
              icon="next"
              tint="green"
              sound="slide"
              label={`Try ${harder.name}`}
              onPress={() => choose(difficulty + 1)}
            />
          ) : (
            <IconButton
              icon="restart"
              tint="green"
              sound="open"
              label="Replay"
              onPress={() => router.push(`/play/${ids[0]}`)}
            />
          )}
          <IconButton
            icon="gift"
            tint="purple"
            sound="open"
            label="Surprise"
            onPress={() => router.push(`/play/${nextSurprise}`)}
          />
        </View>
      </ScrollView>
    </View>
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
  bar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space.sm },
  streak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    height: 52,
    borderRadius: 26,
    borderBottomWidth: 3,
    paddingLeft: 8,
    paddingRight: 14,
  },
  name: { flex: 1, fontFamily: font.bold, fontSize: 37, lineHeight: 48, textAlign: 'center' },
  smallGarden: { width: '66%', alignSelf: 'center' },
  sheet: {
    borderRadius: 28,
    borderBottomWidth: 4,
    padding: space.md,
    paddingBottom: space.sm,
    gap: space.sm,
  },
  heading: { fontFamily: font.bold, fontSize: 21, lineHeight: 30, fontVariant: ['tabular-nums'] },
  actions: { flexDirection: 'row', justifyContent: 'center', gap: space.sm + 4 },
});
