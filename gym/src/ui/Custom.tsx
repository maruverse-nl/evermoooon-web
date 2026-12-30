import { useState } from 'react';
import { Keyboard, Pressable, Text, TextInput, View } from 'react-native';
import { readKg } from '../gym/log';
import { themed, useInk } from './look';
import { useText } from './text';

type Props = { kg: number; step?: number; onChoose: (step?: number) => void };

export function Custom({ kg, step, onChoose }: Props) {
  const text = useText();
  const styles = useStyles();
  const ink = useInk();
  const [typed, setTyped] = useState(step ? String(Math.abs(step)) : '');
  const amount = readKg(typed) ?? 0;

  // a chosen direction stays when you change the number
  const type = (value: string) => {
    setTyped(value);
    const next = (readKg(value) ?? 0) * Math.sign(step ?? 0);
    onChoose(next && kg + next > 0 ? next : undefined);
  };
  const side = (label: string, change: number) => {
    const on = !!step && step === change;
    const off = !amount || kg + change <= 0;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: on, disabled: off }}
        disabled={off}
        onPress={() => {
          Keyboard.dismiss();
          onChoose(on ? undefined : change);
        }}
        style={[styles.side, on && styles.on]}
      >
        <Text style={[text.strong, off && styles.off, on && styles.onText]}>{label}</Text>
      </Pressable>
    );
  };

  return (
    <View style={styles.row}>
      {side('Less', -amount)}
      <TextInput
        accessibilityLabel="Kg more or less"
        style={styles.amount}
        value={typed}
        onChangeText={type}
        placeholder="0"
        placeholderTextColor={ink.dim}
        keyboardType="decimal-pad"
        maxLength={5}
        autoFocus={!step}
        selectTextOnFocus
      />
      <Text style={text.strong}>kg</Text>
      {side('More', amount)}
    </View>
  );
}

const useStyles = themed(ink => ({
  row: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  side: { flex: 1, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', backgroundColor: ink.open },
  on: { backgroundColor: ink.done },
  onText: { color: ink.onDone },
  off: { color: ink.dim },
  amount: { width: 84, height: 52, padding: 0, borderRadius: 12, textAlign: 'center', backgroundColor: ink.open, color: ink.text, fontSize: 24, fontWeight: '700' },
}));
