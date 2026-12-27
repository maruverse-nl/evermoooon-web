import { Pressable, StyleSheet, Text } from 'react-native';
import { ink } from '../theme';
import { text } from './text';

type Props = { label: string; onPress: () => void; quiet?: boolean; disabled?: boolean };

export const Button = ({ label, onPress, quiet, disabled }: Props) => (
  <Pressable
    accessibilityRole="button"
    disabled={disabled}
    onPress={onPress}
    style={({ pressed }) => [styles.button, quiet && styles.quiet, disabled && styles.quiet, pressed && styles.pressed]}
  >
    <Text style={[styles.label, disabled && styles.off]}>{label}</Text>
  </Pressable>
);

export const TextLink = ({ label, onPress, danger }: { label: string; onPress: () => void; danger?: boolean }) => (
  <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
    <Text style={[text.strong, danger && styles.danger]}>{label}</Text>
  </Pressable>
);

const styles = StyleSheet.create({
  button: { minHeight: 64, borderRadius: 32, paddingHorizontal: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: ink.done },
  quiet: { backgroundColor: ink.open },
  pressed: { opacity: 0.6 },
  label: { color: ink.text, fontSize: 20, fontWeight: '700' },
  off: { color: ink.dim },
  link: { minHeight: 48, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center' },
  danger: { color: ink.danger },
});
