import type { ReactNode } from 'react';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

import type { PetName } from '@/game/names';

const INK = '#22302A';

function Eyes({ y = 54, gap = 17, r = 5 }: { y?: number; gap?: number; r?: number }) {
  return (
    <>
      {[50 - gap, 50 + gap].map((x) => (
        <G key={x}>
          <Circle cx={x} cy={y} r={r} fill={INK} />
          <Circle cx={x + 1.6} cy={y - 1.8} r={r * 0.32} fill="#FFFFFF" />
        </G>
      ))}
    </>
  );
}

function Mouth({ y = 66 }: { y?: number }) {
  return (
    <Path
      d={`M43 ${y} Q46.5 ${y + 5} 50 ${y} Q53.5 ${y + 5} 57 ${y}`}
      stroke={INK}
      strokeWidth={2.8}
      strokeLinecap="round"
      fill="none"
    />
  );
}

const FACES: Record<PetName, ReactNode> = {
  cat: (
    <>
      <Path d="M17 48 L19 14 L44 28 Z M83 48 L81 14 L56 28 Z" fill="#6E7683" stroke="#6E7683" strokeWidth={5} strokeLinejoin="round" />
      <Path d="M24 34 L25 22 L35 29 Z M76 34 L75 22 L65 29 Z" fill="#F4B7B0" />
      <Ellipse cx={50} cy={56} rx={37} ry={32} fill="#7F8896" />
      <Path d="M50 26 V37 M40 28 V35 M60 28 V35" stroke="#5B626E" strokeWidth={4} strokeLinecap="round" />
      <Ellipse cx={50} cy={68} rx={16} ry={11} fill="#F1F2F4" />
      <Eyes />
      <Path d="M46 62 H54 L50 67 Z" fill="#E98A84" />
      <Mouth y={69} />
    </>
  ),
  penguin: (
    <>
      <Circle cx={50} cy={52} r={38} fill="#2F4468" />
      <Path d="M50 40 C40 24 18 34 21 56 C23 76 38 84 50 84 C62 84 77 76 79 56 C82 34 60 24 50 40 Z" fill="#FFFFFF" />
      <Eyes y={52} gap={15} />
      <Path d="M41 61 Q50 55 59 61 Q50 73 41 61 Z" fill="#F08A24" />
    </>
  ),
  dog: (
    <>
      <Ellipse cx={50} cy={53} rx={34} ry={34} fill="#FBF6EE" />
      <Path d="M50 20 C70 18 86 34 82 58 C66 62 56 48 50 20 Z" fill="#B87742" />
      <Path d="M22 26 C6 28 4 58 14 68 C24 72 28 50 32 32 Z" fill="#8A5327" />
      <Path d="M78 26 C94 28 96 58 86 68 C76 72 72 50 68 32 Z" fill="#8A5327" />
      <Eyes y={51} gap={15} />
      <Ellipse cx={50} cy={62} rx={7} ry={5} fill={INK} />
      <Mouth y={70} />
      <Path d="M46 75 H54 V79 Q50 84 46 79 Z" fill="#EE7F86" />
    </>
  ),
  chick: (
    <>
      <Path d="M50 22 C44 10 52 6 53 12 C58 6 64 12 52 22 Z" fill="#E9A91C" />
      <Circle cx={50} cy={54} r={35} fill="#FFD84A" />
      <Eyes y={51} gap={17} />
      <Path d="M39 60 L50 54 L61 60 L50 71 Z" fill="#EE7F2D" strokeLinejoin="round" />
      <Circle cx={25} cy={62} r={5} fill="#F9B233" />
      <Circle cx={75} cy={62} r={5} fill="#F9B233" />
    </>
  ),
  bunny: (
    <>
      <Ellipse cx={35} cy={24} rx={10} ry={23} fill="#FFFFFF" transform="rotate(-8 35 24)" />
      <Ellipse cx={65} cy={24} rx={10} ry={23} fill="#FFFFFF" transform="rotate(8 65 24)" />
      <Ellipse cx={35} cy={25} rx={4.5} ry={15} fill="#F6B5C1" transform="rotate(-8 35 25)" />
      <Ellipse cx={65} cy={25} rx={4.5} ry={15} fill="#F6B5C1" transform="rotate(8 65 25)" />
      <Ellipse cx={50} cy={62} rx={33} ry={29} fill="#FFFFFF" />
      <Eyes y={60} gap={16} />
      <Ellipse cx={50} cy={68} rx={4.5} ry={3.2} fill="#EB8296" />
      <Mouth y={73} />
    </>
  ),
  frog: (
    <>
      <Circle cx={29} cy={29} r={15} fill="#4FA64B" />
      <Circle cx={71} cy={29} r={15} fill="#4FA64B" />
      <Ellipse cx={50} cy={57} rx={40} ry={30} fill="#5DB957" />
      <Circle cx={29} cy={29} r={10} fill="#FFFFFF" />
      <Circle cx={71} cy={29} r={10} fill="#FFFFFF" />
      <Eyes y={30} gap={21} r={5.5} />
      <Path d="M28 60 Q50 80 72 60" stroke={INK} strokeWidth={3.2} strokeLinecap="round" fill="none" />
      <Circle cx={21} cy={62} r={5} fill="#F09A9A" />
      <Circle cx={79} cy={62} r={5} fill="#F09A9A" />
    </>
  ),
  owl: (
    <>
      <Path d="M18 40 L17 13 L42 24 H58 L83 13 L82 40 Z" fill="#6B4A7E" stroke="#6B4A7E" strokeWidth={5} strokeLinejoin="round" />
      <Ellipse cx={50} cy={55} rx={36} ry={33} fill="#7D5992" />
      <Circle cx={34} cy={49} r={16} fill="#FFF6E2" />
      <Circle cx={66} cy={49} r={16} fill="#FFF6E2" />
      <Eyes y={49} gap={15} r={7} />
      <Path d="M44 57 H56 L50 69 Z" fill="#F2A02E" strokeLinejoin="round" />
      <Path d="M36 76 Q40 80 44 76 M46 80 Q50 84 54 80 M56 76 Q60 80 64 76" stroke="#D9C3E6" strokeWidth={3} strokeLinecap="round" fill="none" />
    </>
  ),
  fox: (
    <>
      <Path d="M14 46 L14 12 L42 30 Z M86 46 L86 12 L58 30 Z" fill="#D9622B" stroke="#D9622B" strokeWidth={5} strokeLinejoin="round" />
      <Path d="M20 30 L20 21 L29 27 Z M80 30 L80 21 L71 27 Z" fill="#5A2B18" />
      <Path d="M12 48 C18 24 82 24 88 48 C84 70 62 86 50 86 C38 86 16 70 12 48 Z" fill="#EE7A3A" />
      <Path d="M13 52 C28 48 42 58 50 70 C58 58 72 48 87 52 C82 71 62 86 50 86 C38 86 18 71 13 52 Z" fill="#FFF7EE" />
      <Eyes y={52} gap={18} />
      <Ellipse cx={50} cy={74} rx={6} ry={4.5} fill={INK} />
    </>
  ),
};

export function Pet({ name, size }: { name: PetName; size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {FACES[name]}
    </Svg>
  );
}
