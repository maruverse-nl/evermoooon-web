import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { historyOf, showKg, showSets } from '../gym/log';
import type { Session } from '../gym/types';
import { deleteSession, useGym } from '../store/gym';
import { condensed, ink } from '../theme';

const date = (at: number) =>
  new Date(at).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

export default function Progress() {
  const { sessions } = useGym();
  const [opened, setOpened] = useState<string>();
  const names = [...new Set(sessions.flatMap(s => s.lines.map(l => l.exercise)))];

  const remove = (s: Session) =>
    Alert.alert(`Delete ${s.dayName}, ${date(s.at)}?`, 'Its sets disappear from your progress too.', [
      { text: 'Keep', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteSession(s.id) },
    ]);

  if (!sessions.length) return <Text style={styles.empty}>Your workouts show up here once you finish the first one.</Text>;

  return (
    <SafeAreaView edges={['bottom']} style={styles.screen}>
      <ScrollView>
        <Text style={styles.heading}>Best set last time</Text>
        {names.map(name => {
          const past = historyOf(sessions, name);
          const { top } = past[past.length - 1];
          return (
            <Pressable
              key={name}
              accessibilityRole="button"
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}
              onPress={() => router.push({ pathname: '/exercise/[name]', params: { name } })}
            >
              <Text style={styles.name}>{name}</Text>
              <Text style={styles.dim}>{showKg(top.kg)} × {top.reps}</Text>
            </Pressable>
          );
        })}

        <Text style={styles.heading}>Workouts</Text>
        {sessions.map(s => (
          <View key={s.id} style={styles.session}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: opened === s.id }}
              style={styles.sessionTop}
              onPress={() => setOpened(opened === s.id ? undefined : s.id)}
            >
              <Text style={styles.name}>{s.dayName}</Text>
              <Text style={styles.dim}>{date(s.at)}</Text>
            </Pressable>
            {opened === s.id && (
              <View style={styles.lines}>
                {s.lines.map((l, i) => (
                  <Text key={i} style={styles.line}>{l.exercise}: {showSets(l.sets)}</Text>
                ))}
                <Pressable accessibilityRole="button" style={styles.delete} onPress={() => remove(s)}>
                  <Text style={styles.deleteText}>Delete workout</Text>
                </Pressable>
              </View>
            )}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  empty: { color: ink.rubber, fontSize: 17, lineHeight: 24, padding: 20 },
  heading: { color: ink.rubber, fontFamily: condensed, fontWeight: '700', fontSize: 28, paddingHorizontal: 20, paddingTop: 24, paddingBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 54, paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: ink.rule },
  pressed: { opacity: 0.5 },
  name: { flex: 1, color: ink.rubber, fontSize: 17 },
  dim: { color: ink.dim, fontSize: 15 },
  session: { borderBottomWidth: 1, borderBottomColor: ink.rule },
  sessionTop: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 54, paddingHorizontal: 20 },
  lines: { paddingHorizontal: 20, paddingBottom: 4 },
  line: { color: ink.rubber, fontSize: 15, lineHeight: 24 },
  delete: { minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start' },
  deleteText: { color: ink.red, fontSize: 15, fontWeight: '700' },
});
