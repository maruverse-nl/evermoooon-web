import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { clock, historyOf, partsOf, showAmount, showKg, showTotal, total, totalOf } from '../../gym/log';
import { useGym } from '../../store/gym';
import { Chart } from '../../ui/Chart';
import { Screen } from '../../ui/Screen';
import { shortDate, useText } from '../../ui/text';

export default function ExerciseHistory() {
  const text = useText();
  const { name } = useLocalSearchParams<{ name: string }>();
  const past = historyOf(useGym().sessions, name);
  const weighted = past.some(p => total(p) > 0);
  const loaded = past.some(p => !p.body && total(p) > 0); // your own weight says little, there the reps are the progress
  const reps = past.reduce((sum, p) => sum + p.reps, 0);
  return (
    <Screen>
      <Text style={text.title}>{name}</Text>
      {!!past.length && (
        <View style={styles.all}>
          <Text style={text.dim}>{weighted ? 'Total lifted, all time' : 'Total reps, all time'}</Text>
          <Text style={text.title}>{weighted ? showAmount(totalOf(past)) : reps.toLocaleString('en-GB')}</Text>
          {weighted && <Text style={text.dim}>in {reps.toLocaleString('en-GB')} reps</Text>}
        </View>
      )}
      {past.length > 1 && (
        <Chart
          points={past.map(p => ({ at: p.at, value: loaded ? Math.max(...partsOf(p).map(q => q.kg)) : p.reps }))}
          unit={loaded ? 'kg' : 'reps'}
        />
      )}
      <View style={styles.table}>
        {weighted && <Text style={[text.dim, styles.head]}>Total weight</Text>}
        {[...past].reverse().map(p => (
          <Pressable
            key={p.id}
            accessibilityRole="button"
            accessibilityHint="Opens this workout to correct it"
            onPress={() => router.push({ pathname: '/correct/[id]', params: { id: p.id } })}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            <Text style={[text.body, styles.cell]}>{shortDate(p.at)}</Text>
            <Text style={[text.body, styles.cell]}>{showKg(p)}</Text>
            <Text style={[text.body, styles.cell]}>{p.reps} reps{p.secs ? `\nin ${clock(p.secs)}` : ''}</Text>
            {weighted && <Text style={[text.strong, styles.total]}>{total(p) ? showTotal(p) : ''}</Text>}
          </Pressable>
        ))}
      </View>
      <Text style={text.dim}>{past.length ? 'Tap a workout to correct it.' : 'Nothing saved for this exercise.'}</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  all: { marginTop: 12 },
  table: { marginVertical: 16 },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 48, paddingVertical: 6 },
  pressed: { opacity: 0.5 },
  cell: { flex: 1 },
  total: { width: 90, textAlign: 'right' },
  head: { textAlign: 'right' },
});
