import { StyleSheet, useColorScheme } from 'react-native';
import { useGym } from '../store/gym';
import { type Ink, inks } from '../theme';

export function useMode() {
  const phone = useColorScheme();
  const { look } = useGym();
  if (look) return look;
  return phone === 'dark' ? 'dark' : 'light';
}

export const useInk = () => inks[useMode()];

type Styles = Parameters<typeof StyleSheet.create>[0];

export function themed<T extends Styles>(make: (ink: Ink) => T & Styles) {
  const sheets = { light: StyleSheet.create(make(inks.light)), dark: StyleSheet.create(make(inks.dark)) };
  return function useSheet() {
    return sheets[useMode()];
  };
}
