import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { lastLine, LOOSE, nextDay, readEntry, showLine } from '../gym/log';
import { block, WEEKS } from '../gym/weeks';
import { begin, dropDraft, useGym } from '../store/gym';
import { Button, TextLink } from '../ui/Button';
import { Card } from '../ui/Card';
import { Screen } from '../ui/Screen';
import { dayDate, longDate, useText } from '../ui/text';
import { useNow } from '../ui/useNow';

export default function Home() {
  const text = useText();
  const { plan, sessions, draft } = useGym();
  const now = useNow();
  const { start, week, over, ends } = block(plan, now);

  // A choice only counts until the next workout is saved, then the order takes over again.
  const [choice, setChoice] = useState<{ day: string; after?: string }>();
  const picked = choice && choice.after === sessions[0]?.id ? choice.day : undefined;
  const day = plan.days.find(d => d.id === (draft?.dayId ?? picked)) ?? nextDay(plan, sessions);
  const name = day.name.toLowerCase();

  const ready = !draft && !over && !!day.slots.length;
  const saved = sessions[0];

  const startDay = () => {
    begin(day);
    router.push('/workout');
  };
  const discard = () =>
    Alert.alert('Throw this workout away?', 'What you filled in will be lost.', [
      { text: 'Keep', style: 'cancel' },
      { text: 'Throw away', style: 'destructive', onPress: dropDraft },
    ]);

  const footer = (
    <>
      {draft && <Button label={`Continue ${draft.dayName.toLowerCase()}${draft.past ? `, ${longDate(draft.at)}` : ''}`} onPress={() => router.push('/workout')} />}
      {!draft && over && <Button label="See your new exercises" onPress={() => router.push('/swap')} />}
      {ready && <Button label={`Start ${name}`} onPress={startDay} />}
      <View style={styles.second}>
        <Button label="Start any exercise" onPress={() => router.push({ pathname: '/add', params: { day: day.id } })} quiet={!!draft || over || ready} />
      </View>
      {!draft && !over && !day.slots.length && (
        <View style={styles.second}>
          <Button label="Choose exercises" onPress={() => router.push('/routine')} quiet />
        </View>
      )}
      {!draft && over && <TextLink label={`Start ${name} with the old ones`} onPress={startDay} />}
      {draft && <TextLink label="Throw this workout away" onPress={discard} />}
      <View style={styles.links}>
        <TextLink label="Exercises" onPress={() => router.push('/exercises')} />
        <TextLink label="Routine" onPress={() => router.push('/routine')} />
        <TextLink label="Dark mode" onPress={() => router.push('/look')} />
      </View>
    </>
  );

  return (
    <Screen edges={['top', 'bottom']} footer={footer}>
      <Text style={[text.title, styles.title]}>{over ? 'Four weeks done' : `Week ${week + 1} of ${WEEKS}`}</Text>
      <Card
        plan={plan}
        sessions={sessions}
        start={start}
        week={week}
        chosen={draft ? (draft.past ? '' : draft.dayId) : day.id}
        label={draft ? 'Now' : 'Next'}
        onChoose={id => !draft && setChoice({ day: id, after: sessions[0]?.id })}
      />
      {sessions.some(s => s.dayId === LOOSE.id) && (
        <Pressable accessibilityRole="button" onPress={() => router.push('/workouts')} style={({ pressed }) => [styles.fix, pressed && styles.pressed]}>
          <Text style={text.strong}>One workout is not ticked off yet. Tap to fix it.</Text>
        </Pressable>
      )}
      <Text style={text.heading}>{draft ? `${draft.dayName}, in progress` : day.name}</Text>
      {draft && <Text style={text.dim}>Not saved yet. Tap Continue, then {draft.past ? 'Save' : 'Finish'} workout.</Text>}
      {(draft?.entries.map(e => e.exercise) ?? day.slots.map(s => s.options[0])).map((exercise, i) => {
        const line = draft ? readEntry(draft.entries[i]) : lastLine(sessions, exercise);
        return (
          <View key={i} style={styles.exercise}>
            <Text style={[text.body, styles.name]}>{exercise}</Text>
            <Text style={text.dim}>
              {line ? showLine({ ...line, secs: undefined }) : draft ? 'not filled in' : 'new'}
            </Text>
          </View>
        );
      })}
      {!draft && !day.slots.length && <Text style={[text.dim, styles.ends]}>No exercises chosen yet.</Text>}
      {!over && plan.start && <Text style={[text.body, styles.ends]}>You change exercises on Monday {longDate(ends)}.</Text>}
      {!!saved && (
        <Pressable accessibilityRole="button" onPress={() => router.push('/workouts')} style={({ pressed }) => [styles.saved, pressed && styles.pressed]}>
          <Text style={text.dim}>Last saved, tap for all workouts</Text>
          <Text style={text.strong}>{saved.dayName}, {dayDate(saved.at)}</Text>
        </Pressable>
      )}
      {!draft && (
        <View style={styles.past}>
          <Button label="Log a past workout" onPress={() => router.push('/past')} quiet />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: 24 },
  exercise: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingTop: 12 },
  saved: { marginTop: 24 },
  fix: { marginBottom: 20 },
  past: { marginTop: 16 },
  pressed: { opacity: 0.5 },
  name: { flexShrink: 1 },
  ends: { marginTop: 22 },
  second: { marginTop: 10 },
  links: { flexDirection: 'row', justifyContent: 'center', gap: 4, marginTop: 4 },
});
