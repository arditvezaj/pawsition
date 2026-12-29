import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import type { PetName } from '@/game/names';
import { SPIN_FRAMES, afterSpin, blink, duringSpin, fullTurn } from '@/motion';

import { PETS } from './pictures';

type Props = {
  name: PetName;
  size: number;
  happy?: boolean;
  /** Blinks now and then. The number shifts the rhythm, so pets do not blink together. */
  blinks?: number;
  /** Turns once all the way round before settling. */
  spin?: boolean;
};

export function Pet({ name, size, happy = false, blinks, spin = false }: Props) {
  const { calm, happy: smiling, spin: turning } = PETS[name];
  const box = { width: size, height: size };
  return (
    <View style={[box, styles.still]}>
      <Animated.View style={spin && afterSpin}>
        <Image source={happy ? smiling : calm} style={box} accessible={false} />
        {blinks !== undefined && !happy && (
          <Animated.View style={[styles.over, styles.hidden, blink(blinks)]}>
            <Image source={smiling} style={box} accessible={false} />
          </Animated.View>
        )}
      </Animated.View>
      {spin && (
        <Animated.View style={[styles.over, styles.window, styles.hidden, duringSpin]}>
          <Animated.View style={[{ width: size * SPIN_FRAMES, height: size }, fullTurn]}>
            <Image source={turning} style={{ width: size * SPIN_FRAMES, height: size }} accessible={false} />
          </Animated.View>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  /** Browsers would otherwise start dragging the picture itself. */
  still: { pointerEvents: 'none' },
  over: { ...StyleSheet.absoluteFill },
  window: { overflow: 'hidden' },
  hidden: { opacity: 0 },
});
