import { View } from 'react-native';

import { colorOf, type PetName } from '@/game/names';
import { board } from '@/theme';

import { Pet } from './pet';

/** A pet on a raised tile of its own garden colour. */
export function PetTile({ name, size }: { name: PetName; size: number }) {
  const color = colorOf(name);
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.3,
        borderBottomWidth: 3,
        borderBottomColor: board.edges[color],
        backgroundColor: board.gardens[color],
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <Pet name={name} size={size * 0.82} />
    </View>
  );
}
