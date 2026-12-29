import Svg, { Path } from 'react-native-svg';

import { board } from '@/theme';

export function Pond({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Path
        d="M24 20 C40 8 66 10 80 24 C94 38 92 62 82 76 C70 92 42 92 26 82 C8 70 6 36 24 20 Z"
        fill={board.water}
      />
      <Path
        d="M24 42 Q32 34 40 42 T56 42 T72 42 M34 62 Q42 54 50 62 T66 62 T80 62"
        stroke={board.ripple}
        strokeWidth={5}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}
