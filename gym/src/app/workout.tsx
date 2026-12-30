import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { before, LOOSE, lastLine, readEntry, showLine, showTotal, total } from '../gym/log';
import { finishDraft, setDraft, setPlan, useGym } from '../store/gym';
import { Button } from '../ui/Button';
import { Days } from '../ui/Days';
import { themed } from '../ui/look';
import { Rest, RestStart } from '../ui/Rest';
import { Screen } from '../ui/Screen';
import { longDate, useText } from '../ui/text';

export default function Workout() {
  const text = useText();
  const styles = useStyles();
  const { plan, draft, sessions } = useGym();
  const [until, setUntil] = useState<number>();
  const [asks] = useState(draft?.dayId === LOOSE.id); // stays, so a wrong tap can be put right
  if (!draft) return <Redirect href="/" />;

  const missing = draft.entries.filter(e => !readEntry(e)).map(e => e.exercise);

  const done = () => {
    finishDraft();
    router.dismissTo('/');
  };
  const finish = () => {
    if (!missing.length) return done();
    Alert.alert(draft.past ? 'Save without these?' : 'Finish without these?', missing.join('\n'), [
      { text: 'Go back', style: 'cancel' },
      { text: draft.past ? 'Save' : 'Finish', onPress: done },
    ]);
  };

  return (
    <Screen
      footer={
        <>
          {draft.past ? null : until === undefined ? (
            <RestStart
              seconds={plan.rest ?? 90}
              onChange={rest => setPlan({ ...plan, rest })}
              onStart={() => setUntil(Date.now() + (plan.rest ?? 90) * 1000)}
            />
          ) : (
            <Rest until={until} onLonger={() => setUntil(until + 30_000)} onStop={() => setUntil(undefined)} />
          )}
          {asks && missing.length < draft.entries.length && (
            <>
              <Text style={text.strong}>Which day is this workout?</Text>
              <Days days={plan.days} chosen={draft.dayId} onChoose={({ id, name }) => setDraft({ ...draft, dayId: id, dayName: name })} />
            </>
          )}
          <Button label={draft.past ? 'Save workout' : 'Finish workout'} onPress={finish} disabled={missing.length === draft.entries.length || draft.dayId === LOOSE.id} />
        </>
      }
    >
      <Text style={text.title}>{draft.dayName}</Text>
      <Text style={text.dim}>{draft.past ? `${longDate(draft.at)}. Tap an exercise to fill it in.` : 'Tap an exercise to start it.'}</Text>
      {draft.entries.map((entry, i) => {
        const line = readEntry(entry);
        const last = lastLine(before(sessions, draft.at), entry.exercise);
        return (
          <Pressable
            key={i}
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/amrap/[i]', params: { i } })}
            style={({ pressed }) => [styles.row, line && styles.done, pressed && styles.pressed]}
          >
            <View style={styles.words}>
              <Text style={[styles.name, line && styles.doneText]}>{entry.exercise}</Text>
              <Text style={line ? [text.body, styles.doneText] : text.dim}>{line ? showLine(line) : last ? `Last time ${showLine(last)}` : 'New'}{!line && entry.rounds ? `, ${entry.rounds} rounds` : ''}</Text>
            </View>
            {!!line && !!total(line) && <Text style={[styles.name, styles.doneText]}>{showTotal(line)}</Text>}
          </Pressable>
        );
      })}
      <View style={styles.add}>
        <Button label="Add an exercise" onPress={() => router.push('/add')} quiet />
      </View>
    </Screen>
  );
}

const useStyles = themed(ink => ({
  add: { marginTop: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 76, marginTop: 10, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, backgroundColor: ink.open },
  done: { backgroundColor: ink.done },
  doneText: { color: ink.onDone },
  pressed: { opacity: 0.6 },
  words: { flex: 1 },
  name: { color: ink.text, fontSize: 19, lineHeight: 26, fontWeight: '700' },
}));
