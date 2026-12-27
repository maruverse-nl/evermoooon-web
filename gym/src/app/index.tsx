import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { lastLine, nextDay } from '../gym/log';
import { block, WEEKS } from '../gym/weeks';
import { begin, dropDraft, useGym } from '../store/gym';
import { Button, TextLink } from '../ui/Button';
import { Card } from '../ui/Card';
import { Screen } from '../ui/Screen';
import { longDate, text } from '../ui/text';
import { useNow } from '../ui/useNow';

export default function Home() {
  const { plan, sessions, draft } = useGym();
  const now = useNow();
  const { start, week, over, ends } = block(plan, now);

  // A choice only counts until the next workout is saved, then the order takes over again.
  const [choice, setChoice] = useState<{ day: string; after?: string }>();
  const picked = choice && choice.after === sessions[0]?.id ? choice.day : undefined;
  const day = plan.days.find(d => d.id === (draft?.dayId ?? picked)) ?? nextDay(plan, sessions);
  const name = day.name.toLowerCase();

  const go = () => {
    if (!draft) begin(day);
    router.push('/workout');
  };
  const discard = () =>
    Alert.alert('Throw this workout away?', 'What you filled in today will be lost.', [
      { text: 'Keep', style: 'cancel' },
      { text: 'Throw away', style: 'destructive', onPress: dropDraft },
    ]);

  const footer = (
    <>
      {over && !draft ? (
        <>
          <Button label="See your new exercises" onPress={() => router.push('/swap')} />
          <TextLink label={`Start ${name} with the old ones`} onPress={go} />
        </>
      ) : (
        <Button label={`${draft ? 'Continue' : 'Start'} ${name}`} onPress={go} disabled={!draft && !day.slots.length} />
      )}
      {draft && <TextLink label="Throw this workout away" onPress={discard} />}
      <View style={styles.links}>
        <TextLink label="Exercises" onPress={() => router.push('/exercises')} />
        <TextLink label="Change routine" onPress={() => router.push('/routine')} />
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
        chosen={day.id}
        onChoose={id => !draft && setChoice({ day: id, after: sessions[0]?.id })}
      />
      <Text style={text.heading}>{day.name}</Text>
      {day.slots.map(({ id, options: [exercise] }) => {
        const last = lastLine(sessions, exercise);
        return (
          <View key={id} style={styles.exercise}>
            <Text style={[text.body, styles.name]}>{exercise}</Text>
            <Text style={text.dim}>{last ? last.kg ? `${last.kg} kg, ${last.reps} reps` : `${last.reps} reps` : 'new'}</Text>
          </View>
        );
      })}
      {!over && plan.start && <Text style={[text.body, styles.ends]}>You change exercises on Monday {longDate(ends)}.</Text>}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: 24 },
  exercise: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingTop: 12 },
  name: { flexShrink: 1 },
  ends: { marginTop: 22 },
  links: { flexDirection: 'row', justifyContent: 'center', gap: 12, marginTop: 4 },
});
