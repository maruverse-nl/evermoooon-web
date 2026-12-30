import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { historyOf, lastLine, showAmount, showLine, totalOf } from '../gym/log';
import { useGym } from '../store/gym';
import { Screen } from '../ui/Screen';
import { useText } from '../ui/text';

export default function Exercises() {
  const text = useText();
  const { sessions } = useGym();
  const names = [...new Set(sessions.flatMap(s => s.lines.map(l => l.exercise)))];
  return (
    <Screen>
      <Text style={text.title}>Exercises</Text>
      {!!names.length && <Text style={text.dim}>Last time, with all you ever lifted on the right</Text>}
      {!names.length && <Text style={[text.body, styles.empty]}>They show up here after your first workout.</Text>}
      {names.map(name => {
        const last = lastLine(sessions, name)!;
        const all = totalOf(historyOf(sessions, name));
        return (
          <Pressable
            key={name}
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/exercise/[name]', params: { name } })}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            <View style={styles.name}>
              <Text style={text.strong}>{name}</Text>
              <Text style={text.dim}>{showLine(last)}</Text>
            </View>
            {!!all && <Text style={text.strong}>{showAmount(all)}</Text>}
          </Pressable>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  empty: { marginTop: 12 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingVertical: 10 },
  pressed: { opacity: 0.5 },
  name: { flexShrink: 1 },
});
