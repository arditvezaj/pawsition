import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { PETS } from '@/components/pictures';
import { DIFFICULTIES, currentPlace } from '@/game/difficulty';
import { EASE_OUT, pop } from '@/motion';
import { font, space, useTheme } from '@/theme';

import { LOOKS } from './looks';

type Props = { difficulty: number; solved: Set<string>; reduced: boolean; onOpen: (level: number) => void };

/** Where the player is in one difficulty: the level number, and a step for each level. */
export function LevelCard({ difficulty, solved, reduced, onOpen }: Props) {
  const theme = useTheme();
  const { name, about, ids } = DIFFICULTIES[difficulty];
  const { pet, strong } = LOOKS[difficulty];
  const place = currentPlace(difficulty, solved);
  return (
    <Animated.View key={difficulty} entering={FadeIn.duration(180)} style={styles.card}>
      <View style={styles.row}>
        <Animated.View
          style={
            !reduced && { animationName: pop, animationDuration: 360, animationTimingFunction: EASE_OUT }
          }>
          <Image source={PETS[pet].figure} style={styles.figure} accessible={false} />
        </Animated.View>
        <View style={styles.text}>
          <Text style={[styles.about, { color: theme.soft }]}>{about}</Text>
          <Text accessibilityRole="header" style={[styles.level, { color: theme.ink }]}>
            {place === null ? 'All done!' : `Level ${place + 1}`}
          </Text>
          <Text style={[styles.about, { color: theme.soft }]}>
            {place === null ? `You solved every ${name} level.` : `of ${ids.length} in ${name}`}
          </Text>
        </View>
      </View>
      <View style={styles.steps}>
        {ids.map((id, i) => {
          const done = solved.has(String(id));
          const here = i === place;
          return (
            <Pressable
              key={id}
              accessibilityRole="button"
              accessibilityLabel={`${name} ${i + 1}, ${done ? 'solved' : here ? 'your level' : 'not reached yet'}`}
              disabled={!done && !here}
              onPress={() => onOpen(id)}
              style={styles.step}>
              {done ? (
                <Icon name="star" size={26} />
              ) : (
                <View
                  style={[
                    styles.dot,
                    {
                      backgroundColor: here ? theme.card : theme.track,
                      borderColor: here ? strong : theme.track,
                    },
                  ]}
                />
              )}
            </Pressable>
          );
        })}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: { gap: space.xs },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm },
  figure: { width: 112, height: 112 },
  text: { flexShrink: 1, minWidth: 150 },
  about: { fontFamily: font.medium, fontSize: 16, lineHeight: 22 },
  level: { fontFamily: font.bold, fontSize: 38, lineHeight: 44, fontVariant: ['tabular-nums'] },
  steps: { flexDirection: 'row' },
  step: { flex: 1, height: 44, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 18, height: 18, borderRadius: 9, borderWidth: 4 },
});
