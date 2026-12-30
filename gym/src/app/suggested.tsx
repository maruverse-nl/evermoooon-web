import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { suggested, withSuggested } from '../gym/suggested';
import { setPlan, useGym } from '../store/gym';
import { Button } from '../ui/Button';
import { themed } from '../ui/look';
import { Screen } from '../ui/Screen';
import { useText } from '../ui/text';

export default function Suggested() {
  const text = useText();
  const styles = useStyles();
  const { plan } = useGym();
  const filled = (id: string) => !!plan.days.find(d => d.id === id)?.slots.length;
  const [chosen, setChosen] = useState(() => suggested.map(d => d.id).filter(id => !filled(id)));

  const toggle = (id: string) => setChosen(chosen.includes(id) ? chosen.filter(c => c !== id) : [...chosen, id]);
  const use = () => {
    setPlan(withSuggested(plan, chosen));
    router.dismissTo('/');
  };

  return (
    <Screen footer={<Button label={chosen.length === 1 ? 'Use this workout' : `Use these ${chosen.length} workouts`} onPress={use} disabled={!chosen.length} />}>
      <Text style={text.title}>Routine to build muscle</Text>
      <Text style={text.body}>
        Do each workout once a week, 8 to 12 reps a round. That trains chest, back, quads and hamstrings twice. Core is short, so you can do it right after another workout. Pure means the Pure Strength machines.
      </Text>
      {suggested.map(day => {
        const on = chosen.includes(day.id);
        return (
          <Pressable
            key={day.id}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: on }}
            accessibilityLabel={day.name}
            onPress={() => toggle(day.id)}
            style={[styles.day, on && styles.on]}
          >
            <View style={styles.row}>
              <Text style={[text.heading, styles.name, on && styles.onText]}>{day.name}</Text>
              <Text style={[text.strong, on && styles.onText]}>{on ? 'Chosen' : 'Tap to choose'}</Text>
            </View>
            {filled(day.id) && <Text style={[text.body, on && styles.onText]}>{on ? 'Replaces the exercises you have now' : 'You keep the exercises you have now'}</Text>}
            {day.slots.map(slot => (
              <View key={slot.id} style={styles.row}>
                <Text style={[text.body, styles.name, on && styles.onText]}>{slot.options[0]}</Text>
                <Text style={[text.body, on && styles.onText]}>{slot.rounds} rounds</Text>
              </View>
            ))}
          </Pressable>
        );
      })}
      <Text style={[text.dim, styles.end]}>After four weeks most exercises swap for a similar one. You can change any of them under Routine.</Text>
    </Screen>
  );
}

const useStyles = themed(ink => ({
  day: { marginTop: 14, padding: 16, gap: 6, borderRadius: 16, backgroundColor: ink.open },
  on: { backgroundColor: ink.done },
  onText: { color: ink.onDone },
  row: { flexDirection: 'row', alignItems: 'baseline', gap: 12 },
  name: { flex: 1 },
  end: { marginTop: 18 },
}));
