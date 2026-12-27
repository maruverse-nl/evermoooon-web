import { useKeepAwake } from 'expo-keep-awake';
import { Redirect, router, Stack } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { lastSets } from '../gym/log';
import { finishDraft, setDraft, useGym } from '../store/gym';
import { ink } from '../theme';
import { Button } from '../ui/Button';
import { Exercise } from '../ui/Exercise';
import { Rest } from '../ui/Rest';

export default function Workout() {
  useKeepAwake();
  const { draft, sessions } = useGym();
  const [until, setUntil] = useState<number>();
  if (!draft) return <Redirect href="/" />;

  const sets = draft.lines.flatMap(l => l.sets);
  const open = sets.filter(s => !s.done).length;

  const done = () => {
    finishDraft();
    router.dismissTo('/');
  };
  const askDone = () => {
    if (!open) return done();
    Alert.alert('Finish now?', `You haven't logged ${open} of the ${sets.length} sets. Only logged sets are saved.`, [
      { text: 'Keep going', style: 'cancel' },
      { text: 'Finish', onPress: done },
    ]);
  };

  return (
    <SafeAreaView style={styles.screen} edges={['bottom']}>
      <Stack.Screen options={{ title: draft.dayName }} />
      <KeyboardAvoidingView behavior="padding" keyboardVerticalOffset={90} style={styles.screen}>
        <ScrollView keyboardShouldPersistTaps="handled">
          {draft.lines.map((line, i) => (
            <Exercise
              key={i}
              line={line}
              last={lastSets(sessions, line.exercise)}
              onChange={next => setDraft({ ...draft, lines: draft.lines.map((l, j) => (j === i ? next : l)) })}
              onTick={() => setUntil(Date.now() + line.rest * 1000)}
            />
          ))}
          <View style={styles.finish}>
            <Button label="Finish workout" onPress={askDone} disabled={open === sets.length} />
          </View>
        </ScrollView>
        {until !== undefined && open > 0 && (
          <Rest until={until} onMore={() => setUntil(until + 30_000)} onDone={() => setUntil(undefined)} />
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: ink.floor },
  finish: { padding: 20, paddingVertical: 28 },
});
