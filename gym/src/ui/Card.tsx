import { Text, View } from 'react-native';
import type { Plan, Session } from '../gym/types';
import { WEEKS, weekOf } from '../gym/weeks';
import { themed } from './look';
import { useText } from './text';

const weekday = (at: number) => new Date(at).toLocaleDateString('en-GB', { weekday: 'short' });
const weeks = Array.from({ length: WEEKS }, (_, i) => i);

type Props = { plan: Plan; sessions: Session[]; start: string; week: number; };

export function Card({ plan, sessions, start, week }: Props) {
  const text = useText();
  const styles = useStyles();
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={styles.name} />
        {weeks.map(w => <Text key={w} style={[styles.date, w === week && styles.current]}>Wk {w + 1}</Text>)}
      </View>
      {plan.days.map(day => {
        const done = weeks.map(w => sessions.find(s => s.dayId === day.id && weekOf(s.at, start) === w));
        return (
          <View
            key={day.id}
            accessible
            accessibilityLabel={`${day.name}, done in ${done.filter(Boolean).length} of ${WEEKS} weeks`}
            style={styles.row}
          >
            <Text style={[text.strong, styles.name]}>{day.short}</Text>
            {done.map((s, w) => {
              return (
                <View key={w} style={[styles.cell, s && styles.done]}>
                  {!!s && <Text style={[text.strong, styles.doneText]}>{weekday(s.at)}</Text>}
                </View>
              );
            })}
          </View>
        );
      })}
    </View>
  );
}

const useStyles = themed(ink => ({
  card: { marginTop: 20, marginBottom: 24, gap: 3 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  name: { width: 84 },
  date: { flex: 1, textAlign: 'center', color: ink.dim, fontSize: 16, marginBottom: 6 },
  current: { color: ink.text, fontWeight: '700' },
  cell: { flex: 1, height: 50, alignItems: 'center', justifyContent: 'center', backgroundColor: ink.open },
  done: { backgroundColor: ink.done },
  doneText: { color: ink.onDone },
}));
