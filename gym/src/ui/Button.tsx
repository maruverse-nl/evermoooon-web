import { Pressable, StyleSheet, Text } from 'react-native';
import { ink } from '../theme';

type Props = { label: string; onPress: () => void; disabled?: boolean };

export function Button({ label, onPress, disabled }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, (pressed || disabled) && styles.faint]}
    >
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 54, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: ink.rubber },
  faint: { opacity: 0.5 },
  label: { color: ink.white, fontSize: 17, fontWeight: '700' },
});
