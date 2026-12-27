import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { addSlot, useGym } from '../store/gym';
import { TextLink } from '../ui/Button';
import { Screen } from '../ui/Screen';
import { text } from '../ui/text';

export default function Routine() {
  const { plan } = useGym();

  const edit = (day: string, id: string) => router.push({ pathname: '/slot/[id]', params: { id, day } });

  return (
    <Screen>
      <Text style={text.title}>Your routine</Text>
      <Text style={text.dim}>Now on the left, after that on the right. Tap an exercise to change it.</Text>
      {plan.days.map(day => (
        <View key={day.id} style={styles.day}>
          <Text style={text.heading}>{day.name}</Text>
          {day.slots.map(({ id, options: [now, ...later] }) => (
            <Pressable
              key={id}
              accessibilityRole="button"
              onPress={() => edit(day.id, id)}
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            >
              <Text style={[text.strong, styles.half]}>{now}</Text>
              <Text style={[text.dim, styles.half]}>{later.join('\n')}</Text>
            </Pressable>
          ))}
          <View style={styles.add}>
            <TextLink label={`Add to ${day.name.toLowerCase()}`} onPress={() => edit(day.id, addSlot(day.id))} />
          </View>
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  day: { marginTop: 26 },
  row: { flexDirection: 'row', gap: 16, minHeight: 48, paddingVertical: 10 },
  pressed: { opacity: 0.5 },
  half: { flex: 1 },
  add: { alignItems: 'flex-start', marginLeft: -12 },
});
