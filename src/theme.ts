import { useColorScheme } from 'react-native';

const light = {
  skyTop: '#BFE6FA',
  sky: '#E6F5FC',
  cloud: '#FFFFFF',
  card: '#FFFFFF',
  cardEdge: '#CFE0EA',
  ink: '#22304A',
  soft: '#53637D',
  track: '#DCE8F0',
  action: '#14805A',
  actionEdge: '#0C5C40',
  onAction: '#FFFFFF',
};

const dark: typeof light = {
  skyTop: '#141D2E',
  sky: '#1D2A40',
  cloud: '#2A3A55',
  card: '#27354E',
  cardEdge: '#121A29',
  ink: '#EEF4FB',
  soft: '#B0BFD4',
  track: '#3A4A66',
  action: '#7FE0B5',
  actionEdge: '#46A67D',
  onAction: '#0E2A1F',
};

export type Theme = typeof light;

export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? dark : light;
}

/** The board keeps its daytime colours in dark mode, so gardens always look the same. */
export const board = {
  base: '#FFFFFF',
  baseEdge: '#CBD8E3',
  ink: '#22304A',
  cross: 'rgba(34, 48, 74, 0.58)',
  water: '#2F86D1',
  ripple: '#D5ECFB',
  wrong: '#D3293C',
  hint: '#FFFFFF',
  gardens: ['#F79A86', '#FFD45C', '#7CC0F5', '#BFA2F2', '#9AD36A', '#FBB0D2', '#E3CDA4', '#55C4B8'],
  /** The side of each raised garden, a darker shade of its top. */
  edges: ['#D06F5B', '#DBA92B', '#4C96D2', '#9576D0', '#70AC40', '#DB82AC', '#BEA374', '#309C90'],
};

/** Tiles behind the 3D icons: a pale top and a darker side. The same in both modes. */
export const tints = {
  blue: ['#DDEBFF', '#A9C6F0'],
  pink: ['#FFE1EB', '#F0AFC6'],
  yellow: ['#FFF0B5', '#E9C658'],
  green: ['#D3F5E5', '#8CD3B3'],
  purple: ['#E9E1FF', '#BBA8EC'],
  coral: ['#FFE2DB', '#F0AE9E'],
} as const;

export type Tint = keyof typeof tints;

export const space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };

export const font = {
  medium: 'Baloo2_500Medium',
  bold: 'Baloo2_700Bold',
};

export const MAX_WIDTH = 480;
