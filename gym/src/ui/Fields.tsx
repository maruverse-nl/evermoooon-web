import { Text, TextInput, View } from 'react-native';
import { readEntry, showSum, showTotal, total } from '../gym/log';
import type { Entry } from '../gym/types';
import { themed } from './look';
import { useText } from './text';

type Props = { entries: Entry[]; onChange: (entries: Entry[]) => void };

export function Fields({ entries, onChange }: Props) {
  const text = useText();
  const styles = useStyles();
  return entries.map((entry, i) => {
    const line = readEntry(entry);
    const field = (key: 'kg' | 'reps') => (
      <View style={[styles.box, line && styles.done]}>
        <TextInput
          accessibilityLabel={`${entry.exercise}, ${key === 'kg' ? 'weight in kg' : 'total reps'}`}
          style={[styles.input, line && styles.doneText]}
          value={entry[key]}
          onChangeText={value => onChange(entries.map((e, j) => (j === i ? { ...e, [key]: value } : e)))}
          keyboardType={key === 'kg' ? 'decimal-pad' : 'number-pad'}
          maxLength={6}
          selectTextOnFocus
        />
        <Text style={[text.body, line && styles.doneText]}>{key}</Text>
      </View>
    );
    return (
      <View key={i} style={styles.exercise}>
        <Text style={text.strong}>{entry.exercise}{entry.body ? ', body weight' : ''}</Text>
        <View style={styles.boxes}>
          {field('kg')}
          {field('reps')}
        </View>
        {!!line && !!total(line) && (
          <Text style={text.body}>
            {showSum(line)} = <Text style={styles.total}>{showTotal(line)}</Text> in total
          </Text>
        )}
      </View>
    );
  });
}

const useStyles = themed(ink => ({
  exercise: { marginTop: 16, gap: 6 },
  total: { fontWeight: '700' },
  boxes: { flexDirection: 'row', gap: 10 },
  box: { flex: 1, flexDirection: 'row', alignItems: 'center', height: 58, borderRadius: 12, paddingRight: 18, backgroundColor: ink.open },
  done: { backgroundColor: ink.done },
  doneText: { color: ink.onDone },
  input: { flex: 1, minWidth: 0, height: 58, padding: 0, paddingRight: 8, textAlign: 'right', color: ink.text, fontSize: 30, fontWeight: '700' },
}));
