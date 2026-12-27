import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { gained, swap } from '../gym/log';
import { block, inBlock } from '../gym/weeks';
import { setPlan, useGym } from '../store/gym';
import { Button } from '../ui/Button';
import { themed } from '../ui/look';
import { Screen } from '../ui/Screen';
import { longDate, useText } from '../ui/text';

export default function Swap() {
  const text = useText();
  const styles = useStyles();
  const { plan, sessions } = useGym();
  const [kept, setKept] = useState<string[]>([]);
  const { start } = block(plan);
  const count = inBlock(sessions, start).length;

  const use = () => {
    setPlan(swap(plan, kept));
    router.dismissTo('/');
  };
  const toggle = (id: string) => setKept(kept.includes(id) ? kept.filter(k => k !== id) : [...kept, id]);

  return (
    <Screen footer={<Button label="Use these" onPress={use} />}>
      <Text style={text.title}>New exercises</Text>
      <Text style={text.body}>
        You did {count} {count === 1 ? 'workout' : 'workouts'} since {longDate(new Date(`${start}T12:00:00`))}. Tap an exercise if you want to keep it.
      </Text>
      {plan.days.filter(d => d.slots.length).map(day => (
        <View key={day.id} style={styles.day}>
          <Text style={text.heading}>{day.name}</Text>
          {day.slots.map(({ id, options }) => {
            const stays = kept.includes(id) || options.length === 1;
            return (
              <Pressable
                key={id}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: stays, disabled: options.length === 1 }}
                accessibilityLabel={`Keep ${options[0]}`}
                disabled={options.length === 1}
                onPress={() => toggle(id)}
                style={styles.row}
              >
                <View style={styles.half}>
                  <Text style={text.body}>{options[0]}</Text>
                  <Text style={text.dim}>{gained(sessions, start, options[0])}</Text>
                </View>
                <View style={[styles.half, styles.next, stays && styles.stays]}>
                  <Text style={[text.strong, stays && styles.staysText]}>{stays ? 'Stays' : options[1]}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
    </Screen>
  );
}

const useStyles = themed(ink => ({
  day: { marginTop: 26 },
  row: { flexDirection: 'row', gap: 12, minHeight: 60, marginTop: 10 },
  half: { flex: 1 },
  next: { borderRadius: 12, paddingHorizontal: 12, paddingVertical: 6, justifyContent: 'center', backgroundColor: ink.open },
  stays: { backgroundColor: ink.done },
  staysText: { color: ink.onDone },
}));
