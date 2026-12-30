import { StyleSheet, Text, View } from 'react-native';
import { byWeek, showAmount } from '../gym/log';
import { dateFrom, monday } from '../gym/weeks';
import { useGym } from '../store/gym';
import { Chart } from '../ui/Chart';
import { Screen } from '../ui/Screen';
import { shortDate, useText } from '../ui/text';
import { useNow } from '../ui/useNow';

export default function Weeks() {
  const text = useText();
  const weeks = byWeek(useGym().sessions);
  const current = monday(useNow());
  return (
    <Screen>
      <Text style={text.title}>Weight per week</Text>
      <Text style={text.dim}>{weeks.length ? 'All weight you lifted in your saved workouts.' : 'Nothing saved yet.'}</Text>
      {weeks.length > 1 && <Chart points={weeks.map(w => ({ at: dateFrom(w.start, 0).getTime(), value: Math.round(w.kg) })).reverse()} unit="kg" />}
      <View style={styles.list}>
        {weeks.map(({ start, kg, count }) => (
          <View key={start} style={styles.row}>
            <View style={styles.words}>
              <Text style={text.strong}>{start === current ? 'This week' : `${shortDate(dateFrom(start, 0))} to ${shortDate(dateFrom(start, 6))}`}</Text>
              <Text style={text.dim}>{count} {count === 1 ? 'workout' : 'workouts'}</Text>
            </View>
            <Text style={text.heading}>{showAmount(kg)}</Text>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { marginTop: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  words: { flex: 1 },
});
