import { Redirect, router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { before, bodyKg, clock, lastLine, nextKg, partsOf, readEntries, readEntry, showLine, showSum, showTotal, stepsFor, total } from '../../gym/log';
import { addReps, removeEntry, setEntry, useGym } from '../../store/gym';
import { Button, TextLink } from '../../ui/Button';
import { Count } from '../../ui/Count';
import { Custom } from '../../ui/Custom';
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
  const [custom, setCustom] = useState(false);
  const [fixing, setFixing] = useState(false);
  const entry = draft?.entries[i];
  if (!entry) return <Redirect href="/" />;

  const last = lastLine(before(sessions, draft.at), entry.exercise);
  const line = readEntry(entry);
  const steps = line?.round ? stepsFor(line.kg, line.round) : [];
  const counted = typing || draft.past || !!entry.reps;
  const summary = !!line?.secs && !fixing;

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
          body={entry.body}
          step={entry.step}
          own={entry.own}
          onStep={(step, own) => setEntry(i, { step, own, want: undefined })}
          nth={entry.nth ?? 0}
          rounds={entry.rounds}
          want={entry.want ?? (nextKg(entry) ? String(nextKg(entry)) : '')}
          onWant={want => setEntry(i, { want, step: undefined, own: undefined })}
          onAdd={(n, round) => addReps(i, n, round)}
          onDone={secs => {
            setEntry(i, { secs, want: undefined });
            setTyping(true);
            setFixing(false);
            setStarts(undefined);
          }}
        />
      </>
    );
  }

  // Goes on where the clock stopped. Reps typed by hand have no time, so counting starts over.
  const count = () => {
    if (!entry.secs) setEntry(i, { reps: '', round: '', parts: undefined, nth: undefined });
    setStarts(Date.now() - (entry.secs ?? 0) * 1000);
  };
  const done = () => router.dismissTo('/workout');
  const remove = () => {
    done();
    removeEntry(i);
  };
  // Your own weight comes back from the last time you filled it in, the other weight from the last time you used one.
  const toggleBody = () => {
    const mine = bodyKg([...readEntries(draft.entries), ...sessions.flatMap(s => s.lines)]);
    const kg = entry.body ? (last?.body ? undefined : last?.kg) : mine;
    setEntry(i, { body: !entry.body, kg: kg ? String(kg) : '', step: undefined, own: undefined, want: undefined });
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
      {summary ? (
        <View style={styles.did}>
          <Text style={text.heading}>
            {line.reps} reps in {clock(line.secs ?? 0)}
          </Text>
          {!!total(line) && (
            <>
              {partsOf(line).map((part, n) => (
                <View key={n} style={styles.row}>
                  <Text style={[text.body, styles.grow]}>
                    {part.kg} kg × {part.reps} reps
                  </Text>
                  <Text style={text.body}>{showTotal(part)}</Text>
                </View>
              ))}
              <View style={styles.row}>
                <Text style={[text.heading, styles.grow]}>Total weight lifted</Text>
                <Text style={text.heading}>{showTotal(line)}</Text>
              </View>
            </>
          )}
        </View>
      ) : (
        <>
          {field('kg', entry.body ? 'Your body weight in kg' : entry.parts ? 'Last weight in kg' : 'Weight in kg')}
          {!entry.parts && (
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: !!entry.body }}
              onPress={toggleBody}
              style={[styles.body, entry.body && styles.on]}
            >
              <Text style={[text.strong, entry.body && styles.onText]}>Body weight</Text>
            </Pressable>
          )}
          {entry.body && <Text style={text.dim}>Fill in what you weigh to count it in your totals, or leave it empty to count only reps.</Text>}
          {!counted && <Text style={[text.body, styles.how]}>{entry.rounds ? `Do ${entry.rounds} rounds of 8 to 12 reps. Press Start, tap the screen for every rep and press Pause after each round.` : 'Press Start and tap the screen for every rep.'}</Text>}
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
            <View style={styles.did}>
              <Text style={text.dim}>Total weight lifted</Text>
              <Text style={text.heading}>
                {showSum(line)} = {showTotal(line)}
              </Text>
            </View>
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
        </>
      )}
      {!!line && !line.body && (
        <View style={styles.next}>
          <Text style={text.heading}>{!steps.length ? 'Other weight next workout?' : steps[0] > 0 ? 'Go heavier next workout?' : 'Go lighter next workout?'}</Text>
          {!!line.round && (
            <Text style={text.dim}>
              You did {line.round} {line.round === 1 ? 'rep' : 'reps'} in your last round.
            </Text>
          )}
          <View style={styles.steps}>
            <Steps
              steps={steps}
              chosen={entry.own ? undefined : entry.step}
              onChoose={step => (setCustom(false), setEntry(i, { step, own: undefined }))}
              onCustom={() => setCustom(true)}
            />
          </View>
          {(custom || (entry.own && !!entry.step)) && (
            <View style={styles.custom}>
              <Custom kg={line.kg} step={entry.own ? entry.step : undefined} onChoose={step => setEntry(i, { step, own: true })} />
            </View>
          )}
          <Text style={text.body}>
            {line.next ? `You start with ${line.next} kg next workout.` : line.kg ? `Pick nothing to stay at ${line.kg} kg.` : 'Pick nothing to stay without weight.'}
          </Text>
        </View>
      )}
      <View style={styles.remove}>
        {summary && <TextLink label="Correct the numbers" onPress={() => setFixing(true)} />}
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
  next: { marginTop: 24 },
  steps: { flexDirection: 'row', marginVertical: 10 },
  did: { marginTop: 18 },
  row: { flexDirection: 'row', marginTop: 6 },
  body: { alignSelf: 'flex-start', minHeight: 48, justifyContent: 'center', marginTop: 10, marginBottom: 6, paddingHorizontal: 18, borderRadius: 24, backgroundColor: ink.open },
  on: { backgroundColor: ink.done },
  onText: { color: ink.onDone },
  custom: { flexDirection: 'row', marginBottom: 10 },
  remove: { alignItems: 'flex-start', marginLeft: -12, marginTop: 12 },
}));
