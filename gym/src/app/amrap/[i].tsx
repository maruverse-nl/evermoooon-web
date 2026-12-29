import { Redirect, router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { before, lastLine, readEntry, showLine, showTotal, stepsFor } from '../../gym/log';
import { addReps, removeEntry, setEntry, useGym } from '../../store/gym';
import { Button, TextLink } from '../../ui/Button';
import { Count } from '../../ui/Count';
import { themed, useInk } from '../../ui/look';
import { Round } from '../../ui/Rest';
import { Screen } from '../../ui/Screen';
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
  const steps = line ? stepsFor(line.kg, line.reps) : [];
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
          onAdd={n => addReps(i, n)}
          onDone={secs => {
            setEntry(i, { secs });
            setTyping(true);
            setStarts(undefined);
          }}
        />
      </>
    );
  }

  // Goes on where the clock stopped. Reps typed by hand have no time, so counting starts over.
  const count = () => {
    if (!entry.secs) setEntry(i, { reps: '' });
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
        {last ? `Last time ${showLine(last)}${last.kg ? `, ${showTotal(last)} in total` : ''}` : 'New exercise'}
      </Text>
      {field('kg', 'Weight in kg')}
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
      {!!line?.kg && (
        <Text style={[text.heading, styles.sum]}>
          {line.kg} kg × {line.reps} = {showTotal(line)}
        </Text>
      )}
      {!!steps.length && (
        <>
          <Text style={[text.heading, styles.sum]}>Next time</Text>
          <View style={styles.steps}>
            {steps.map(step => {
              const on = entry.step === step;
              return (
                <Pressable
                  key={step}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  onPress={() => setEntry(i, { step: on ? undefined : step })}
                  style={[styles.step, on && styles.on]}
                >
                  <Text style={[text.strong, on && styles.onText]}>{step > 0 ? '+' : ''}{step} kg</Text>
                </Pressable>
              );
            })}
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
  steps: { flexDirection: 'row', gap: 10, marginVertical: 10 },
  step: { flex: 1, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', backgroundColor: ink.open },
  on: { backgroundColor: ink.done },
  onText: { color: ink.onDone },
  sum: { marginTop: 20 },
  remove: { alignItems: 'flex-start', marginLeft: -12, marginTop: 12 },
}));
