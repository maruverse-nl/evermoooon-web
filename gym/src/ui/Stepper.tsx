import { Pressable, StyleSheet, Text, View } from 'react-native';
import { condensed, ink } from '../theme';

type Props = {
  label: string;
  value: number;
  onChange: (n: number) => void;
  min: number;
  max: number;
  step?: number;
  show?: (n: number) => string;
};

export function Stepper({ label, value, onChange, min, max, step = 1, show = String }: Props) {
  const button = (sign: string, name: string, to: number) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${name} ${label}`}
      disabled={to < min || to > max}
      onPress={() => onChange(to)}
      style={({ pressed }) => [styles.button, (pressed || to < min || to > max) && styles.faint]}
    >
      <Text style={styles.sign}>{sign}</Text>
    </Pressable>
  );
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      {button('-', 'Lower', value - step)}
      <Text style={styles.value}>{show(value)}</Text>
      {button('+', 'Raise', value + step)}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 52 },
  label: { flex: 1, color: ink.rubber, fontSize: 16 },
  button: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  faint: { opacity: 0.25 },
  sign: { color: ink.rubber, fontSize: 26, fontWeight: '700' },
  value: { minWidth: 72, textAlign: 'center', color: ink.rubber, fontFamily: condensed, fontWeight: '700', fontSize: 20 },
});
