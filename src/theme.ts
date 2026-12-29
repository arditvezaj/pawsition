import { useColorScheme } from 'react-native';

const light = {
  lawn: '#DDEBCF',
  card: '#F6FAF0',
  ink: '#1E3328',
  soft: '#4C6354',
  line: '#B9CFA9',
  action: '#1F6B45',
  onAction: '#FFFFFF',
};

const dark: typeof light = {
  lawn: '#14211A',
  card: '#1F3027',
  ink: '#EAF3E4',
  soft: '#A9BEAF',
  line: '#35493D',
  action: '#8ED3A5',
  onAction: '#10241A',
};

export type Theme = typeof light;

export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? dark : light;
}

/** The board keeps its daytime colours in dark mode, so gardens always look the same. */
export const board = {
  ink: '#1E3328',
  cross: 'rgba(30, 51, 40, 0.62)',
  water: '#2F7FC1',
  ripple: '#D5ECFB',
  shade: 'rgba(30, 51, 40, 0.58)',
  wrong: '#B3261E',
  hint: '#FFFFFF',
  gardens: ['#F3A08C', '#F7D65F', '#8FC6F0', '#C5ABEE', '#A3D06F', '#F7B6D6', '#DCCBAE', '#5FC2B6'],
};

export const space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };

export const font = {
  medium: 'Baloo2_500Medium',
  bold: 'Baloo2_700Bold',
};

export const MAX_WIDTH = 480;
