import { router } from 'expo-router';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { clearRoutine, restoreMine, useGym } from '../store/gym';
import { Button, TextLink } from '../ui/Button';
import { Screen } from '../ui/Screen';
import { useText } from '../ui/text';

export default function Routine() {
  const text = useText();
  const { plan } = useGym();

  const edit = (day: string, id: string) => router.push({ pathname: '/slot/[id]', params: { id, day } });

  const clear = () =>
    Alert.alert('Remove all exercises from your routine?', 'The workouts you logged stay.', [
      { text: 'Keep', style: 'cancel' },
      { text: 'Remove all', style: 'destructive', onPress: clearRoutine },
    ]);

  return (
    <Screen>
      <Text style={text.title}>Your routine</Text>
      <Text style={text.dim}>The exercises you do on each day. Tap one to change it.</Text>
      <View style={styles.suggested}>
        <Button label="Routine to build muscle" onPress={() => router.push('/suggested')} quiet />
      </View>
      {!!plan.mine && (
        <View style={styles.suggested}>
          <Button label="Put my old exercises back" onPress={restoreMine} quiet />
        </View>
      )}
      {plan.days.map(day => (
        <View key={day.id} style={styles.day}>
          <Text style={text.heading}>{day.name}</Text>
          {day.slots.map(({ id, rounds, options: [now, ...later] }) => (
            <Pressable
              key={id}
              accessibilityRole="button"
              onPress={() => edit(day.id, id)}
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            >
              <Text style={text.strong}>{now}</Text>
              {!!rounds && <Text style={text.dim}>{rounds} rounds</Text>}
              {!!later.length && <Text style={text.dim}>Later: {later.join(', ')}</Text>}
            </Pressable>
          ))}
          <View style={styles.add}>
            <TextLink label={`Add to ${day.name.toLowerCase()}`} onPress={() => edit(day.id, 'new')} />
          </View>
        </View>
      ))}
      {plan.days.some(d => d.slots.length) && (
        <View style={styles.clear}>
          <TextLink label="Remove all exercises" onPress={clear} danger />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  suggested: { marginTop: 16 },
  day: { marginTop: 26 },
  row: { minHeight: 48, justifyContent: 'center', paddingVertical: 8 },
  pressed: { opacity: 0.5 },
  add: { alignItems: 'flex-start', marginLeft: -12 },
  clear: { alignItems: 'flex-start', marginLeft: -12, marginTop: 26 },
});
