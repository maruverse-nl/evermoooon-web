import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { fill, parseKg, readyForMore, showSets, suggest } from '../gym/log';
import { onBar } from '../gym/plates';
import type { DraftLine, DraftSet, LoggedSet } from '../gym/types';
import { condensed, ink } from '../theme';
import { Plates } from './Plates';

type Props = { line: DraftLine; last?: LoggedSet[]; onChange: (line: DraftLine) => void; onTick: () => void };

export function Exercise({ line, last, onChange, onTick }: Props) {
  const put = (i: number, set: DraftSet) => onChange({ ...line, sets: line.sets.map((s, j) => (j === i ? set : s)) });

  const current = line.sets.findIndex(s => !s.done);
  const upcoming = line.sets[current];
  const kg = upcoming && (upcoming.kg.trim() ? parseKg(upcoming.kg) : suggest(line, current, last).kg);

  return (
    <View style={styles.block}>
      <Text style={styles.name}>{line.exercise}</Text>
      <Text style={styles.dim}>
        {line.sets.length} × {line.low}-{line.high} reps, {line.rest} s rest
      </Text>
      {last && <Text style={styles.dim}>Last time: {showSets(last)}</Text>}
      {readyForMore(line, last) && (
        <Text style={styles.more}>You got {line.high} reps or more on every set last time. Go a bit heavier.</Text>
      )}
      {onBar(line.exercise) && kg !== undefined && <Plates kg={kg} />}

      {line.sets.map((set, i) => {
        const hint = suggest(line, i, last);
        const filled = fill(set, hint);
        const field = (key: 'kg' | 'reps', placeholder: string) => (
          <>
            <TextInput
              accessibilityLabel={`${line.exercise}, set ${i + 1}, ${key}`}
              style={[styles.input, set.done && styles.inputDone]}
              value={set[key]}
              onChangeText={text => put(i, { ...set, [key]: text })}
              editable={!set.done}
              placeholder={placeholder}
              placeholderTextColor={ink.dim}
              keyboardType={key === 'kg' ? 'decimal-pad' : 'number-pad'}
              maxLength={6}
              selectTextOnFocus
            />
            <Text style={styles.dim}>{key}</Text>
          </>
        );
        return (
          <View key={i} style={styles.set}>
            <Text style={styles.number}>{i + 1}</Text>
            {field('kg', String(hint.kg ?? 0))}
            {field('reps', String(hint.reps ?? ''))}
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: set.done, disabled: !set.done && !filled }}
              accessibilityLabel={`${line.exercise}, set ${i + 1} done`}
              disabled={!set.done && !filled}
              onPress={() => {
                if (set.done) return put(i, { ...set, done: false });
                if (filled) put(i, filled);
                onTick();
              }}
              style={[styles.tick, set.done && styles.ticked, !set.done && !filled && styles.waiting]}
            >
              <Text style={[styles.tickText, set.done && styles.tickedText]}>{set.done ? 'Done' : 'Log'}</Text>
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  block: { paddingHorizontal: 20, paddingVertical: 22, borderBottomWidth: 1, borderBottomColor: ink.rule },
  name: { color: ink.rubber, fontFamily: condensed, fontWeight: '700', fontSize: 28, lineHeight: 34 },
  dim: { color: ink.dim, fontSize: 15, lineHeight: 22 },
  more: { color: ink.green, fontSize: 15, lineHeight: 22, fontWeight: '700' },
  set: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 },
  number: { width: 18, color: ink.dim, fontSize: 16 },
  input: { flex: 1, minWidth: 0, height: 52, backgroundColor: ink.white, borderWidth: 1, borderColor: ink.rubber, textAlign: 'center', color: ink.rubber, fontFamily: condensed, fontWeight: '700', fontSize: 24, padding: 0 },
  inputDone: { backgroundColor: ink.floor, borderColor: ink.rule },
  tick: { width: 68, height: 52, borderWidth: 2, borderColor: ink.rubber, alignItems: 'center', justifyContent: 'center' },
  ticked: { backgroundColor: ink.green, borderColor: ink.green },
  waiting: { opacity: 0.35 },
  tickText: { color: ink.rubber, fontSize: 16, fontWeight: '700' },
  tickedText: { color: ink.white },
});
