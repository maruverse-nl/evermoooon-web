import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { showTotal, total } from '../gym/log';
import { block, WEEKS } from '../gym/weeks';
import { useGym } from '../store/gym';
import { Card } from '../ui/Card';
import { Screen } from '../ui/Screen';
import { dayDate, useText } from '../ui/text';

export default function Workouts() {
  const text = useText();
  const { plan, sessions } = useGym();
  const { start, week, over } = block(plan);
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
            </View>
            {!!kg && <Text style={text.strong}>{showTotal({ kg, reps: 1 })}</Text>}
          </Pressable>
        );
      })}
      {!!plan.start && !over && (
        <>
          <Text style={[text.heading, styles.weeks]}>Week {week + 1} of {WEEKS} with these exercises</Text>
          <Card plan={plan} sessions={sessions} start={start} week={week} />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12, paddingVertical: 12 },
  weeks: { marginTop: 24 },
  pressed: { opacity: 0.5 },
  words: { flex: 1 },
});
