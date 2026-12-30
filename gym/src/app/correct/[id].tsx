import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text } from 'react-native';
import { readEntries } from '../../gym/log';
import type { Entry, Session } from '../../gym/types';
import { correct, deleteSession, useGym } from '../../store/gym';
import { Button, TextLink } from '../../ui/Button';
import { Days } from '../../ui/Days';
import { Fields } from '../../ui/Fields';
import { Screen } from '../../ui/Screen';
import { longDate, useText } from '../../ui/text';

export default function Correct() {
  const text = useText();
  const { id } = useLocalSearchParams<{ id: string }>();
  const session = useGym().sessions.find(s => s.id === id);
  return session ? <Form session={session} /> : <Screen><Text style={text.body}>This workout is deleted.</Text></Screen>;
}

function Form({ session }: { session: Session }) {
  const text = useText();
  const { plan } = useGym();
  const [entries, setEntries] = useState<Entry[]>(() =>
    session.lines.map(l => ({ exercise: l.exercise, kg: l.kg ? String(l.kg) : '', reps: String(l.reps), secs: l.secs, round: String(l.round ?? (l.next ? l.reps : '')), step: l.next && l.next - l.kg, own: !!l.next, parts: l.parts, body: l.body })),
  );
  const [day, setDay] = useState({ id: session.dayId, name: session.dayName });
  const lines = readEntries(entries);

  const save = () => {
    correct({ ...session, dayId: day.id, dayName: day.name, lines });
    router.back();
  };
  const remove = () =>
    Alert.alert('Delete this workout?', `${session.dayName} on ${longDate(session.at)} also disappears from your progress.`, [
      { text: 'Keep', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => (router.back(), deleteSession(session.id)) },
    ]);

  return (
    <Screen
      footer={
        <>
          <Button label="Save" onPress={save} disabled={lines.length < entries.length} />
          <TextLink label="Delete workout" onPress={remove} danger />
        </>
      }
    >
      <Text style={text.title}>{day.name}</Text>
      <Text style={text.dim}>{longDate(session.at)}</Text>
      <Text style={[text.heading, styles.which]}>Counts as</Text>
      <Days days={plan.days} chosen={day.id} onChoose={setDay} />
      <Fields entries={entries} onChange={setEntries} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  which: { marginTop: 20 },
});
