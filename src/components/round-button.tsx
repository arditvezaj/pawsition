import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';

import { pressMotion } from '@/motion';
import { playSound, type SoundName } from '@/sound';
import { useTheme } from '@/theme';

import { Icon } from './icon';
import type { IconName } from './pictures';

type Props = { icon: IconName; label: string; onPress: () => void; sound?: SoundName | null };

export function RoundButton({ icon, label, onPress, sound = 'button' }: Props) {
  const theme = useTheme();
  const [pressed, setPressed] = useState(false);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => {
        if (sound) playSound(sound);
        onPress();
      }}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}>
      <Animated.View
        style={[
          styles.button,
          pressMotion,
          {
            backgroundColor: theme.card,
            borderBottomColor: theme.cardEdge,
            transform: [{ scale: pressed ? 0.92 : 1 }],
          },
        ]}>
        <Icon name={icon} size={34} />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderBottomWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
