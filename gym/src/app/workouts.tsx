import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LOOSE, showTotal, total } from '../gym/log';
import { useGym } from '../store/gym';
import { Screen } from '../ui/Screen';
import { dayDate, useText } from '../ui/text';

export default function Workouts() {
  const text = useText();
  const { sessions } = useGym();
  return (
    <Screen>
      <Text style={text.title}>Saved workouts</Text>
      <Text style={text.dim}>{sessions.length ? 'Tap one to see or change it.' : 'Nothing saved yet.'}</Text>
      {sessions.map(s => {
        const kg = s.lines.reduce((sum, l) => sum + total(l), 0);
        return (
          <Pressable
            key={s.id}
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/correct/[id]', params: { id: s.id } })}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            <View style={styles.words}>
              <Text style={text.strong}>{s.dayName}, {dayDate(s.at)}</Text>
              <Text style={text.dim}>{s.lines.map(l => l.exercise).join(', ')}</Text>
              {s.dayId === LOOSE.id && <Text style={text.strong}>Tap to tick it off as lower, upper or full</Text>}
            </View>
            {!!kg && <Text style={text.strong}>{showTotal({ kg, reps: 1 })}</Text>}
          </Pressable>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12, paddingVertical: 12 },
  pressed: { opacity: 0.5 },
  words: { flex: 1 },
});
