import { Platform } from 'react-native';

export const ink = {
  floor: '#E6E8E6',
  rubber: '#17191A',
  dim: '#5A6062',
  rule: '#C3C8C6',
  white: '#FFFFFF',
  red: '#C8202F',
  blue: '#1D4F9E',
  yellow: '#F2BC1B',
  green: '#1F7A4A',
};

// Days take the colours of the competition plates: 25, 20, 15 and 10 kg.
const dayInks = [
  { fill: ink.red, text: ink.white },
  { fill: ink.blue, text: ink.white },
  { fill: ink.yellow, text: ink.rubber },
  { fill: ink.green, text: ink.white },
];
export const dayInk = (i: number) => dayInks[Math.max(i, 0) % dayInks.length];

export const condensed = Platform.select({
  android: 'sans-serif-condensed',
  ios: 'AvenirNextCondensed-Bold',
  default: '"Roboto Condensed", "Arial Narrow", sans-serif',
});
