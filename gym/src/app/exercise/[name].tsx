import { useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { historyOf, showSets } from '../../gym/log';
import { useGym } from '../../store/gym';
import { condensed, ink } from '../../theme';
import { Chart } from '../../ui/Chart';

export default function ExerciseHistory() {
  const { name } = useLocalSearchParams<{ name: string }>();
  const past = historyOf(useGym().sessions, name);
  if (!past.length) return <Text style={styles.title}>Nothing logged for {name}.</Text>;

  const weighted = past.some(p => p.top.kg > 0);
  return (
    <SafeAreaView edges={['bottom']} style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>{name}</Text>
        <Chart
          points={past.map(p => ({ at: p.at, value: weighted ? p.top.kg : p.top.reps }))}
          unit={weighted ? 'kg' : 'reps'}
        />
        <View style={styles.table}>
          {[...past].reverse().map(p => (
            <View key={p.at} style={styles.row}>
              <Text style={styles.date}>{new Date(p.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</Text>
              <Text style={styles.sets}>{showSets(p.sets)}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { padding: 20 },
  title: { color: ink.rubber, fontFamily: condensed, fontWeight: '700', fontSize: 30, marginBottom: 14 },
  table: { marginTop: 20, borderTopWidth: 2, borderTopColor: ink.rubber },
  row: { flexDirection: 'row', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: ink.rule },
  date: { width: 80, color: ink.dim, fontSize: 16 },
  sets: { flex: 1, color: ink.rubber, fontSize: 16, lineHeight: 22 },
});
