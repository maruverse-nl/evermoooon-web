import { router } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { nextDay } from '../gym/log';
import { block, pick } from '../gym/rotation';
import type { Day } from '../gym/types';
import { begin, dropDraft, useGym } from '../store/gym';
import { condensed, dayInk, ink } from '../theme';
import { Button } from '../ui/Button';

const shortDate = (d: Date | number) =>
  new Date(d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

export default function Home() {
  const { plan, sessions, draft } = useGym();
  const { index, week, next } = block(plan);
  const up = draft ? plan.days.find(d => d.id === draft.dayId) : nextDay(plan, sessions);
  const colour = dayInk(up ? plan.days.indexOf(up) : 0);
  const name = draft?.dayName ?? up?.name;
  const exercises = draft?.lines.map(l => l.exercise) ?? up?.slots.map(s => pick(s, index)) ?? [];

  const start = (day: Day) => {
    begin(day);
    router.push('/workout');
  };
  const discard = () =>
    Alert.alert('Throw this workout away?', 'The sets you logged in it will be lost.', [
      { text: 'Keep', style: 'cancel' },
      { text: 'Throw away', style: 'destructive', onPress: dropDraft },
    ]);
  const last = (day: Day) => {
    const session = sessions.find(s => s.dayId === day.id);
    return session ? shortDate(session.at) : 'not done yet';
  };

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {name ? (
          <View style={[styles.next, { backgroundColor: colour.fill }]}>
            <Text style={[styles.small, { color: colour.text }]}>{draft ? 'In progress' : 'Next workout'}</Text>
            <Text style={[styles.name, { color: colour.text }]}>{name}</Text>
            {exercises.map((e, i) => <Text key={i} style={[styles.exercise, { color: colour.text }]}>{e}</Text>)}
            <View style={styles.start}>
              {draft && <Button label="Continue" onPress={() => router.push('/workout')} />}
              {!draft && up && <Button label="Start" onPress={() => start(up)} disabled={!up.slots.length} />}
              {draft && (
                <Pressable accessibilityRole="button" onPress={discard} style={styles.discard}>
                  <Text style={[styles.small, { color: colour.text }]}>Throw away</Text>
                </Pressable>
              )}
            </View>
          </View>
        ) : (
          <Text style={styles.empty}>There are no days in your routine yet. Add one under Routine.</Text>
        )}

        {!draft &&
          plan.days.filter(d => d !== up).map(d => (
            <Pressable
              key={d.id}
              accessibilityRole="button"
              accessibilityLabel={`Start ${d.name}`}
              disabled={!d.slots.length}
              onPress={() => start(d)}
              style={({ pressed }) => [styles.other, pressed && styles.pressed]}
            >
              <View style={[styles.swatch, { backgroundColor: dayInk(plan.days.indexOf(d)).fill }]} />
              <Text style={styles.otherName}>{d.name}</Text>
              <Text style={styles.dim}>{last(d)}</Text>
            </Pressable>
          ))}

        {week !== undefined && (
          <Text style={styles.rotation}>
            {next
              ? `Week ${week} of ${plan.weeks} with these exercises. New ones from ${shortDate(next)}.`
              : `The exercises change every ${plan.weeks} weeks, counted from your first workout.`}
          </Text>
        )}
      </ScrollView>
      <View style={styles.footer}>
        <Pressable accessibilityRole="button" style={styles.link} onPress={() => router.push('/progress')}>
          <Text style={styles.linkText}>Progress</Text>
        </Pressable>
        <Pressable accessibilityRole="button" style={styles.link} onPress={() => router.push('/routine')}>
          <Text style={styles.linkText}>Routine</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: ink.floor },
  scroll: { paddingBottom: 24 },
  next: { padding: 20, paddingTop: 28 },
  small: { fontSize: 15, fontWeight: '600' },
  name: { fontFamily: condensed, fontWeight: '700', fontSize: 52, lineHeight: 58, marginBottom: 14 },
  exercise: { fontSize: 17, lineHeight: 27 },
  start: { marginTop: 24 },
  discard: { minHeight: 48, alignItems: 'center', justifyContent: 'center', marginBottom: -12 },
  empty: { color: ink.rubber, fontSize: 17, lineHeight: 24, padding: 20 },
  other: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 20, minHeight: 64, borderBottomWidth: 1, borderBottomColor: ink.rule },
  pressed: { opacity: 0.5 },
  swatch: { width: 8, height: 32 },
  otherName: { flex: 1, color: ink.rubber, fontSize: 18, fontWeight: '600' },
  dim: { color: ink.dim, fontSize: 15 },
  rotation: { color: ink.dim, fontSize: 15, lineHeight: 22, padding: 20 },
  footer: { flexDirection: 'row', borderTopWidth: 2, borderTopColor: ink.rubber },
  link: { flex: 1, height: 58, alignItems: 'center', justifyContent: 'center' },
  linkText: { color: ink.rubber, fontSize: 17, fontWeight: '700' },
});
