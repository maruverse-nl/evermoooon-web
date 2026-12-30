import { Pressable, Text, View } from 'react-native';
import { inBlock, monday } from '../gym/weeks';
import type { Plan, Session } from '../gym/types';
import { themed } from './look';
import { useText } from './text';

type Props = { plan: Plan; sessions: Session[]; now: number; chosen: string; label: string; onChoose: (dayId: string) => void };

export function Week({ plan, sessions, now, chosen, label, onChoose }: Props) {
  const text = useText();
  const styles = useStyles();
  const recent = inBlock(sessions, monday(now));
  return (
    <View style={styles.week}>
      {plan.days.map(day => {
        const done = recent.some(s => s.dayId === day.id);
        const next = chosen === day.id;
        const state = next ? label : done ? 'Done' : 'To do';
        return (
          <Pressable
            key={day.id}
            accessibilityRole="button"
            accessibilityState={{ selected: next }}
            accessibilityLabel={`${day.name}, ${done ? 'done' : 'not done'} this week`}
            onPress={() => onChoose(day.id)}
            style={[styles.cell, done && styles.done, next && styles.next]}
          >
            <Text style={[text.strong, done && styles.doneText, next && styles.nextText]}>{day.short}</Text>
            <Text style={[styles.state, done && styles.doneText, next && styles.nextText]}>{state}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = themed(ink => ({
  week: { flexDirection: 'row', gap: 6, marginTop: 10 },
  cell: { flex: 1, minHeight: 68, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: ink.open },
  state: { color: ink.dim, fontSize: 16 },
  done: { backgroundColor: ink.done },
  doneText: { color: ink.onDone },
  next: { backgroundColor: ink.text },
  nextText: { color: ink.page },
}));
