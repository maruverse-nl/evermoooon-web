import { Pressable, Text } from 'react-native';
import { themed } from './look';
import { useText } from './text';

type Props = { label: string; onPress: () => void; quiet?: boolean; disabled?: boolean };

export function Button({ label, onPress, quiet, disabled }: Props) {
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, quiet && styles.quiet, disabled && styles.quiet, pressed && styles.pressed]}
    >
      <Text style={[styles.label, (quiet || disabled) && styles.plain, disabled && styles.off]}>{label}</Text>
    </Pressable>
  );
}

export function TextLink({ label, onPress, danger }: { label: string; onPress: () => void; danger?: boolean }) {
  const text = useText();
  const styles = useStyles();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
      <Text style={[text.strong, danger && styles.danger]}>{label}</Text>
    </Pressable>
  );
}

const useStyles = themed(ink => ({
  button: { minHeight: 64, borderRadius: 32, paddingHorizontal: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: ink.done },
  quiet: { backgroundColor: ink.open },
  pressed: { opacity: 0.6 },
  label: { textAlign: 'center', color: ink.onDone, fontSize: 20, fontWeight: '700' },
  plain: { color: ink.text },
  off: { color: ink.dim },
  link: { minHeight: 48, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center' },
  danger: { color: ink.danger },
}));
