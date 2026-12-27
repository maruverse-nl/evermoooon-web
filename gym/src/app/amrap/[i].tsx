import { Redirect, router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { lastLine, readEntry, showLine, showTotal } from '../../gym/log';
import { addReps, setEntry, setPlan, useGym } from '../../store/gym';
import { ink } from '../../theme';
import { Button, TextLink } from '../../ui/Button';
import { Count } from '../../ui/Count';
import { Round } from '../../ui/Rest';
import { Screen } from '../../ui/Screen';
import { text } from '../../ui/text';

const READY = 5_000; // time to put the phone down and pick up the weight

export default function Amrap() {
  const i = Number(useLocalSearchParams<{ i: string }>().i);
  const { plan, draft, sessions } = useGym();
  const [starts, setStarts] = useState<number>();
  const [result, setResult] = useState(false);
  const entry = draft?.entries[i];
  if (!entry) return <Redirect href="/" />;

  const mins = plan.mins ?? 5;
  const last = lastLine(sessions, entry.exercise);
  const line = readEntry(entry);

  if (starts !== undefined) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <Count
          exercise={entry.exercise}
          starts={starts}
          ends={starts + mins * 60_000}
          reps={Number(entry.reps) || 0}
          target={last?.mins === mins ? last.reps : undefined}
          onAdd={n => addReps(i, n)}
          onOver={() => {
            setStarts(undefined);
            setResult(true);
          }}
        />
      </>
    );
  }

  const begin = () => {
    setEntry(i, { reps: '', mins });
    setStarts(Date.now() + READY);
  };
  const field = (key: 'kg' | 'reps', label: string) => (
    <View style={styles.box}>
      <TextInput
        accessibilityLabel={label}
        style={styles.input}
        value={entry[key]}
        onChangeText={value => setEntry(i, { [key]: value })}
        keyboardType={key === 'kg' ? 'decimal-pad' : 'number-pad'}
        maxLength={6}
        selectTextOnFocus
      />
      <Text style={text.heading}>{key}</Text>
    </View>
  );

  if (result) {
    return (
      <Screen footer={<Button label="Save" onPress={() => router.back()} disabled={!line} />}>
        <Stack.Screen options={{ headerShown: true }} />
        <Text style={text.title}>{entry.exercise}</Text>
        <Text style={text.dim}>Correct the reps if you missed a tap.</Text>
        {field('reps', 'Total reps')}
        <View style={styles.adjust}>
          <Round label="-1" name="1 rep less" onPress={() => addReps(i, -1)} />
          <Round label="+1" name="1 rep more" onPress={() => addReps(i, 1)} />
          <Round label="+5" name="5 reps more" onPress={() => addReps(i, 5)} />
          <Round label="+10" name="10 reps more" onPress={() => addReps(i, 10)} />
        </View>
        {field('kg', 'Weight in kg')}
        {!!line?.kg && (
          <Text style={[text.heading, styles.sum]}>
            {line.kg} kg × {line.reps} = {showTotal(line)}
          </Text>
        )}
        {last && <Text style={text.dim}>Last time {showLine(last)}{last.kg ? `, ${showTotal(last)} in total` : ''}</Text>}
      </Screen>
    );
  }

  return (
    <Screen
      footer={
        <>
          <Button label={line ? 'Start again from 0' : 'Start'} onPress={begin} />
          <TextLink
            label={line ? 'Correct the result' : 'Fill in without the timer'}
            onPress={() => {
              if (!line) setEntry(i, { mins: undefined });
              setResult(true);
            }}
          />
        </>
      }
    >
      <Text style={text.title}>{entry.exercise}</Text>
      <Text style={text.dim}>{last ? `Last time ${showLine(last)}` : 'New'}</Text>
      {field('kg', 'Weight in kg')}
      <View style={styles.minutes}>
        <Round label="-" name="1 minute shorter" onPress={() => setPlan({ ...plan, mins: Math.max(1, mins - 1) })} />
        <Text style={styles.mins}>{mins} min</Text>
        <Round label="+" name="1 minute longer" onPress={() => setPlan({ ...plan, mins: Math.min(60, mins + 1) })} />
      </View>
      <Text style={text.body}>You get 5 seconds to get ready. Then tap the big yellow area for every rep.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: 'row', alignItems: 'center', height: 96, marginTop: 20, paddingRight: 24, borderRadius: 16, backgroundColor: ink.open },
  input: { flex: 1, minWidth: 0, height: 96, padding: 0, paddingRight: 12, textAlign: 'right', color: ink.text, fontSize: 56, fontWeight: '700' },
  adjust: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  minutes: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginVertical: 24 },
  mins: { color: ink.text, fontSize: 40, fontWeight: '700' },
  sum: { marginTop: 24, marginBottom: 4 },
});
