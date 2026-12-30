import { Redirect, router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { before, lastLine, nextKg, readEntry, showLine, showSum, showTotal, stepsFor, total } from '../../gym/log';
import { addReps, removeEntry, setEntry, useGym } from '../../store/gym';
import { Button, TextLink } from '../../ui/Button';
import { Count } from '../../ui/Count';
import { themed, useInk } from '../../ui/look';
import { Round } from '../../ui/Rest';
import { Screen } from '../../ui/Screen';
import { Steps } from '../../ui/Steps';
import { useText } from '../../ui/text';

export default function Amrap() {
  const text = useText();
  const styles = useStyles();
  const ink = useInk();
  const i = Number(useLocalSearchParams<{ i: string }>().i);
  const { draft, sessions } = useGym();
  const [starts, setStarts] = useState<number>();
  const [typing, setTyping] = useState(false);
  const entry = draft?.entries[i];
  if (!entry) return <Redirect href="/" />;

  const last = lastLine(before(sessions, draft.at), entry.exercise);
  const line = readEntry(entry);
  const steps = line?.round ? stepsFor(line.kg, line.round) : [];
  const counted = typing || draft.past || !!entry.reps;

  if (starts !== undefined) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <Count
          exercise={entry.exercise}
          starts={starts}
          reps={Number(entry.reps) || 0}
          target={last?.reps}
          round={Number(entry.round) || 0}
          kg={Number(entry.kg.trim().replace(',', '.')) || 0}
          step={entry.step}
          onStep={step => setEntry(i, { step, want: undefined })}
          want={entry.want ?? (nextKg(entry) ? String(nextKg(entry)) : '')}
          onWant={want => setEntry(i, { want, step: undefined })}
          onAdd={(n, round) => addReps(i, n, round)}
          onDone={secs => {
            setEntry(i, { secs, want: undefined });
            setTyping(true);
            setStarts(undefined);
          }}
        />
      </>
    );
  }

  // Goes on where the clock stopped. Reps typed by hand have no time, so counting starts over.
  const count = () => {
    if (!entry.secs) setEntry(i, { reps: '', round: '', parts: undefined });
    setStarts(Date.now() - (entry.secs ?? 0) * 1000);
  };
  const done = () => router.dismissTo('/workout');
  const remove = () => {
    done();
    removeEntry(i);
  };
  const field = (key: 'kg' | 'reps', label: string) => (
    <View style={styles.box}>
      <TextInput
        accessibilityLabel={label}
        style={styles.input}
        value={entry[key]}
        onChangeText={value => setEntry(i, { [key]: value })}
        placeholder="0"
        placeholderTextColor={ink.dim}
        keyboardType={key === 'kg' ? 'decimal-pad' : 'number-pad'}
        maxLength={6}
        selectTextOnFocus
      />
      <Text style={text.heading}>{key}</Text>
    </View>
  );

  return (
    <Screen
      footer={
        <>
          {counted ? (
            <>
              <Button label="Save" onPress={done} disabled={!line} />
              {!draft.past && <TextLink label={entry.secs ? 'Go on counting' : 'Count live instead'} onPress={count} />}
            </>
          ) : (
            <>
              <Button label="Start" onPress={count} />
              <TextLink label="I'm already done, type my reps" onPress={() => setTyping(true)} />
            </>
          )}
        </>
      }
    >
      <Stack.Screen options={{ headerShown: true }} />
      <Text style={text.title}>{entry.exercise}</Text>
      <Text style={text.dim}>
        {last ? `Last time ${showLine(last)}${total(last) ? `, ${showTotal(last)} in total` : ''}` : 'New exercise'}
      </Text>
      {field('kg', entry.parts ? 'Last weight in kg' : 'Weight in kg')}
      {!counted && <Text style={[text.body, styles.how]}>Press Start and tap the screen for every rep.</Text>}
      {counted && field('reps', 'Total reps')}
      {counted && (
        <View style={styles.adjust}>
          <Round label="-1" name="1 rep less" onPress={() => addReps(i, -1)} />
          <Round label="+1" name="1 rep more" onPress={() => addReps(i, 1)} />
          <Round label="+5" name="5 reps more" onPress={() => addReps(i, 5)} />
          <Round label="+10" name="10 reps more" onPress={() => addReps(i, 10)} />
        </View>
      )}
      {!!line && !!total(line) && (
        <Text style={[text.heading, styles.sum]}>
          {showSum(line)} = {showTotal(line)}
        </Text>
      )}
      {!!line && (
        <View style={styles.last}>
          <Text style={[text.body, styles.grow]}>Reps in your last round</Text>
          <TextInput
            accessibilityLabel="Reps in your last round"
            style={styles.round}
            value={entry.round ?? ''}
            onChangeText={round => setEntry(i, { round })}
            placeholder="0"
            placeholderTextColor={ink.dim}
            keyboardType="number-pad"
            maxLength={4}
            selectTextOnFocus
          />
        </View>
      )}
      {!!steps.length && (
        <>
          <Text style={[text.heading, styles.next]}>Next time</Text>
          <View style={styles.steps}>
            <Steps steps={steps} chosen={entry.step} onChoose={step => setEntry(i, { step })} />
          </View>
          {!!line?.next && <Text style={text.dim}>You start with {line.next} kg next time.</Text>}
        </>
      )}
      <View style={styles.remove}>
        <TextLink label="Remove from this workout" onPress={remove} danger />
      </View>
    </Screen>
  );
}

const useStyles = themed(ink => ({
  box: { flexDirection: 'row', alignItems: 'center', height: 88, marginTop: 14, paddingRight: 24, borderRadius: 16, backgroundColor: ink.open },
  input: { flex: 1, minWidth: 0, height: 88, padding: 0, paddingRight: 12, textAlign: 'right', color: ink.text, fontSize: 52, fontWeight: '700' },
  adjust: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  how: { marginTop: 18 },
  last: { flexDirection: 'row', alignItems: 'center', marginTop: 14 },
  grow: { flex: 1 },
  round: { width: 96, height: 56, borderRadius: 12, textAlign: 'center', backgroundColor: ink.open, color: ink.text, fontSize: 24, fontWeight: '700' },
  next: { marginTop: 14 },
  steps: { flexDirection: 'row', marginVertical: 10 },
  sum: { marginTop: 20 },
  remove: { alignItems: 'flex-start', marginLeft: -12, marginTop: 12 },
}));
