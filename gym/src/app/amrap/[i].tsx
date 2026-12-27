import { Redirect, router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { lastLine, readEntry, showLine, showTotal } from '../../gym/log';
import { addReps, setEntry, useGym } from '../../store/gym';
import { ink } from '../../theme';
import { Button, TextLink } from '../../ui/Button';
import { Count } from '../../ui/Count';
import { Round } from '../../ui/Rest';
import { Screen } from '../../ui/Screen';
import { text } from '../../ui/text';

export default function Amrap() {
  const i = Number(useLocalSearchParams<{ i: string }>().i);
  const { draft, sessions } = useGym();
  const [starts, setStarts] = useState<number>();
  const [result, setResult] = useState(false);
  const entry = draft?.entries[i];
  if (!entry) return <Redirect href="/" />;

  const last = lastLine(sessions, entry.exercise);
  const line = readEntry(entry);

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
            setStarts(undefined);
            setResult(true);
          }}
        />
      </>
    );
  }

  const begin = () => {
    setEntry(i, { reps: '', secs: undefined });
    setStarts(Date.now());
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
            label={line ? 'Correct the result' : 'Fill in without counting'}
            onPress={() => {
              setResult(true);
            }}
          />
        </>
      }
    >
      <Text style={text.title}>{entry.exercise}</Text>
      <Text style={text.dim}>{last ? `Last time ${showLine(last)}` : 'New'}</Text>
      {field('kg', 'Weight in kg')}
      <Text style={[text.body, styles.how]}>Tap the big yellow area for every rep and press Done at the end. Pause stops the clock until your next tap.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: 'row', alignItems: 'center', height: 96, marginTop: 20, paddingRight: 24, borderRadius: 16, backgroundColor: ink.open },
  input: { flex: 1, minWidth: 0, height: 96, padding: 0, paddingRight: 12, textAlign: 'right', color: ink.text, fontSize: 56, fontWeight: '700' },
  adjust: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  how: { marginTop: 20 },
  sum: { marginTop: 24, marginBottom: 4 },
});
