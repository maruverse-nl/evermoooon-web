import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { Slot } from '../gym/types';
import { ink } from '../theme';
import { Stepper } from './Stepper';

type Props = {
  slot: Slot;
  onChange: (slot: Slot) => void;
  onRemove: () => void;
  onUp?: () => void;
  onDown?: () => void;
};

export function SlotForm({ slot, onChange, onRemove, onUp, onDown }: Props) {
  const [text, setText] = useState(slot.options.join('\n'));

  const type = (next: string) => {
    setText(next);
    const options = next.split('\n').map(o => o.trim()).filter(Boolean);
    if (options.length) onChange({ ...slot, options });
  };
  const link = (label: string, onPress?: () => void, red?: boolean) => (
    <Pressable accessibilityRole="button" disabled={!onPress} onPress={onPress} style={[styles.link, !onPress && styles.faint]}>
      <Text style={[styles.linkText, red && styles.red]}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={styles.form}>
      <Text style={styles.label}>One exercise per line. Each swap moves one line down, and after the last line it starts again at the top.</Text>
      <TextInput
        accessibilityLabel="Exercises in this rotation"
        style={styles.options}
        multiline
        value={text}
        onChangeText={type}
        textAlignVertical="top"
      />
      <Stepper label="Sets" value={slot.sets} min={1} max={10} onChange={sets => onChange({ ...slot, sets })} />
      <Stepper label="Reps from" value={slot.low} min={1} max={slot.high} onChange={low => onChange({ ...slot, low })} />
      <Stepper label="Reps to" value={slot.high} min={slot.low} max={50} onChange={high => onChange({ ...slot, high })} />
      <Stepper label="Rest" value={slot.rest} min={15} max={300} step={15} show={n => `${n} s`} onChange={rest => onChange({ ...slot, rest })} />
      <View style={styles.links}>
        {link('Move up', onUp)}
        {link('Move down', onDown)}
        {link('Remove', onRemove, true)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { paddingHorizontal: 20, paddingBottom: 10 },
  label: { color: ink.dim, fontSize: 14, lineHeight: 20, marginBottom: 8 },
  options: { minHeight: 104, borderWidth: 1, borderColor: ink.rubber, backgroundColor: ink.white, padding: 12, fontSize: 16, lineHeight: 24, color: ink.rubber },
  links: { flexDirection: 'row', justifyContent: 'space-between' },
  link: { minHeight: 48, justifyContent: 'center' },
  faint: { opacity: 0.3 },
  linkText: { color: ink.rubber, fontSize: 16, fontWeight: '700' },
  red: { color: ink.red },
});
