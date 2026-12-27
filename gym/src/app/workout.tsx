import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Alert, Text } from 'react-native';
import { lastLine, readEntry } from '../gym/log';
import { finishDraft, setDraft, setPlan, useGym } from '../store/gym';
import { Button } from '../ui/Button';
import { Fields } from '../ui/Fields';
import { Rest, RestStart } from '../ui/Rest';
import { Screen } from '../ui/Screen';
import { text } from '../ui/text';

export default function Workout() {
  const { plan, draft, sessions } = useGym();
  const [until, setUntil] = useState<number>();
  if (!draft) return <Redirect href="/" />;

  const missing = draft.entries.filter(e => !readEntry(e)).map(e => e.exercise);
  const known = draft.entries.some(e => lastLine(sessions, e.exercise));

  const done = () => {
    finishDraft();
    router.dismissTo('/');
  };
  const finish = () => {
    if (!missing.length) return done();
    Alert.alert('Finish without these?', missing.join('\n'), [
      { text: 'Go back', style: 'cancel' },
      { text: 'Finish', onPress: done },
    ]);
  };

  return (
    <Screen
      footer={
        <>
          {until === undefined ? (
            <RestStart
              seconds={plan.rest ?? 90}
              onChange={rest => setPlan({ ...plan, rest })}
              onStart={() => setUntil(Date.now() + (plan.rest ?? 90) * 1000)}
            />
          ) : (
            <Rest until={until} onLonger={() => setUntil(until + 30_000)} onStop={() => setUntil(undefined)} />
          )}
          <Button label="Finish workout" onPress={finish} disabled={missing.length === draft.entries.length} />
        </>
      }
    >
      <Text style={text.title}>{draft.dayName}</Text>
      <Text style={text.dim}>{known ? 'On the right: last time' : 'Weight and total reps per exercise'}</Text>
      <Fields entries={draft.entries} onChange={entries => setDraft({ ...draft, entries })} last={e => lastLine(sessions, e)} />
    </Screen>
  );
}
