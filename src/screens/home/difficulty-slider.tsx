import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Pet } from '@/components/pet';
import { DIFFICULTIES, currentPlace } from '@/game/difficulty';
import type { PetName } from '@/game/names';
import { playSound } from '@/sound';
import { font, tints, useTheme } from '@/theme';

import { LOOKS } from './looks';

type Props = { value: number; solved: Set<string>; onChange: (difficulty: number) => void };

const COUNT = DIFFICULTIES.length;
const THUMB = 54;
const TRACK = 14;
const SNAP = { duration: 380, dampingRatio: 0.75 };

/** Drag the pet, or tap a name, to pick a difficulty. Under each name is the level the player is at. */
export function DifficultySlider({ value, solved, onChange }: Props) {
  const theme = useTheme();
  const [width, setWidth] = useState(0);
  const column = width / COUNT;
  const x = useSharedValue(0);
  /** How far from the middle of the pet the finger took hold. */
  const grip = useSharedValue(0);
  const picked = useSharedValue(value);

  useEffect(() => {
    picked.set(value);
    if (width > 0) x.set(withSpring(value * (width / COUNT), SNAP));
  }, [value, width, x, picked]);

  const pick = (difficulty: number) => {
    if (difficulty === value) return;
    playSound('button');
    if (Platform.OS !== 'web') void Haptics.selectionAsync();
    onChange(difficulty);
  };

  const follow = (finger: number) => {
    'worklet';
    x.set(Math.min(Math.max(finger - column / 2 - grip.get(), 0), column * (COUNT - 1)));
    const nearest = Math.round(x.get() / column);
    if (nearest === picked.get()) return;
    picked.set(nearest);
    scheduleOnRN(pick, nearest);
  };

  const pan = usePanGesture({
    // Sideways only, so the page still scrolls when a finger moves up or down here.
    activeOffsetX: [-6, 6],
    failOffsetY: [-12, 12],
    onBegin: (e) => {
      'worklet';
      const from = e.x - column / 2 - x.get();
      grip.set(Math.abs(from) <= THUMB / 2 ? from : 0);
    },
    onActivate: (e) => {
      'worklet';
      follow(e.x);
    },
    onUpdate: (e) => {
      'worklet';
      follow(e.x);
    },
    onFinalize: () => {
      'worklet';
      x.set(withSpring(picked.get() * column, SNAP));
    },
  });

  const thumbStyle = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));
  const fillStyle = useAnimatedStyle(() => ({ width: x.get() }));
  const step = (by: number) => pick(Math.min(Math.max(value + by, 0), COUNT - 1));

  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      <GestureDetector gesture={pan}>
        <View
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel="Difficulty"
          accessibilityValue={{ min: 0, max: COUNT - 1, now: value, text: DIFFICULTIES[value].name }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(e) => step(e.nativeEvent.actionName === 'increment' ? 1 : -1)}
          style={styles.slider}>
          {width > 0 && (
            <>
              <View
                style={[
                  styles.track,
                  { left: column / 2, width: column * (COUNT - 1), backgroundColor: theme.track },
                ]}
              />
              <Animated.View
                style={[styles.track, { left: column / 2, backgroundColor: LOOKS[value].strong }, fillStyle]}
              />
              {DIFFICULTIES.map(({ name }, i) => (
                <View
                  key={name}
                  style={[
                    styles.stop,
                    {
                      left: column * (i + 0.5) - STOP / 2,
                      backgroundColor: i <= value ? LOOKS[value].strong : theme.track,
                      borderColor: theme.card,
                    },
                  ]}
                />
              ))}
              <Animated.View
                style={[
                  styles.thumb,
                  {
                    left: column / 2 - THUMB / 2,
                    backgroundColor: tints[LOOKS[value].tint][0],
                    borderColor: LOOKS[value].strong,
                  },
                  thumbStyle,
                ]}>
                <Pet name={LOOKS[value].pet as PetName} size={40} />
              </Animated.View>
            </>
          )}
        </View>
      </GestureDetector>

      <View style={styles.names}>
        {DIFFICULTIES.map(({ name }, i) => {
          const place = currentPlace(i, solved);
          const at = place === null ? 'All done' : `Level ${place + 1}`;
          return (
            <Pressable
              key={name}
              accessibilityRole="button"
              accessibilityState={{ selected: i === value }}
              accessibilityLabel={`${name}, ${at}`}
              onPress={() => pick(i)}
              style={styles.name}>
              <Text numberOfLines={1} style={[styles.label, { color: i === value ? theme.ink : theme.soft }]}>
                {name}
              </Text>
              <Text style={[styles.count, { color: i === value ? theme.ink : theme.soft }]}>{at}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const STOP = 22;

const styles = StyleSheet.create({
  slider: { height: THUMB + 6, justifyContent: 'center', userSelect: 'none' },
  track: { position: 'absolute', height: TRACK, borderRadius: TRACK / 2 },
  stop: { position: 'absolute', width: STOP, height: STOP, borderRadius: STOP / 2, borderWidth: 4 },
  thumb: {
    position: 'absolute',
    width: THUMB,
    height: THUMB,
    borderRadius: THUMB / 2,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  names: { flexDirection: 'row' },
  name: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  label: { fontFamily: font.bold, fontSize: 16, lineHeight: 21 },
  count: { fontFamily: font.medium, fontSize: 15, lineHeight: 20, fontVariant: ['tabular-nums'] },
});
