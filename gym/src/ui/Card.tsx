import { Pressable, Text, View } from 'react-native';
import type { Plan, Session } from '../gym/types';
import { WEEKS, weekOf } from '../gym/weeks';
import { themed } from './look';
import { useText } from './text';

const weekday = (at: number) => new Date(at).toLocaleDateString('en-GB', { weekday: 'short' });
const weeks = Array.from({ length: WEEKS }, (_, i) => i);

type Props = { plan: Plan; sessions: Session[]; start: string; week: number; chosen: string; label: string; onChoose: (dayId: string) => void };

export function Card({ plan, sessions, start, week, chosen, label, onChoose }: Props) {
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
          <Pressable
            key={day.id}
            accessibilityRole="button"
            accessibilityState={{ selected: chosen === day.id }}
            accessibilityLabel={`${day.name}, done in ${done.filter(Boolean).length} of ${WEEKS} weeks`}
            onPress={() => onChoose(day.id)}
            style={styles.row}
          >
            <Text style={[text.strong, styles.name]}>{day.short}</Text>
            {done.map((s, w) => {
              const next = !s && w === week && chosen === day.id;
              return (
                <View key={w} style={[styles.cell, s && styles.done, next && styles.next]}>
                  <Text style={[text.strong, s && styles.doneText, next && styles.nextText]}>{s ? weekday(s.at) : next ? label : ''}</Text>
                </View>
              );
            })}
          </Pressable>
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
  next: { backgroundColor: ink.text },
  nextText: { color: ink.page },
}));
