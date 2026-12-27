import { StyleSheet, Text, TextInput, View } from 'react-native';
import { readEntry, showTotal } from '../gym/log';
import type { Entry, Line } from '../gym/types';
import { ink } from '../theme';
import { text } from './text';

type Props = { entries: Entry[]; onChange: (entries: Entry[]) => void; last?: (exercise: string) => Line | undefined };

export function Fields({ entries, onChange, last }: Props) {
  return entries.map((entry, i) => {
    const before = last?.(entry.exercise);
    const line = readEntry(entry);
    const field = (key: 'kg' | 'reps') => (
      <View style={[styles.box, line && styles.done]}>
        <TextInput
          accessibilityLabel={`${entry.exercise}, ${key === 'kg' ? 'weight in kg' : 'total reps'}`}
          style={styles.input}
          value={entry[key]}
          onChangeText={value => onChange(entries.map((e, j) => (j === i ? { ...e, [key]: value } : e)))}
          keyboardType={key === 'kg' ? 'decimal-pad' : 'number-pad'}
          maxLength={6}
          selectTextOnFocus
        />
        <Text style={text.body}>{key}</Text>
      </View>
    );
    return (
      <View key={i} style={styles.exercise}>
        <View style={styles.top}>
          <Text style={[text.strong, styles.name]}>{entry.exercise}</Text>
          {before && <Text style={text.dim}>{before.kg ? `${before.kg} kg, ${before.reps}` : before.reps}</Text>}
        </View>
        <View style={styles.boxes}>
          {field('kg')}
          {field('reps')}
        </View>
        {!!line?.kg && (
          <Text style={text.body}>
            {line.kg} kg × {line.reps} = <Text style={styles.total}>{showTotal(line)}</Text> in total
          </Text>
        )}
      </View>
    );
  });
}

const styles = StyleSheet.create({
  exercise: { marginTop: 16, gap: 6 },
  top: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  name: { flexShrink: 1 },
  total: { fontWeight: '700' },
  boxes: { flexDirection: 'row', gap: 10 },
  box: { flex: 1, flexDirection: 'row', alignItems: 'center', height: 58, borderRadius: 12, paddingRight: 18, backgroundColor: ink.open },
  done: { backgroundColor: ink.done },
  input: { flex: 1, minWidth: 0, height: 58, padding: 0, paddingRight: 8, textAlign: 'right', color: ink.text, fontSize: 30, fontWeight: '700' },
});
