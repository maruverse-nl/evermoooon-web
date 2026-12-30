import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, TextInput } from 'react-native';
import { findExercise, knownExercises } from '../gym/log';
import { addExercise, useGym } from '../store/gym';
import { Button } from '../ui/Button';
import { themed, useInk } from '../ui/look';
import { Screen } from '../ui/Screen';
import { useText } from '../ui/text';

export default function Add() {
  const text = useText();
  const styles = useStyles();
  const ink = useInk();
  const { plan, sessions } = useGym();
  const { day } = useLocalSearchParams<{ day?: string }>();
  const [typed, setTyped] = useState('');
  const names = knownExercises(plan, sessions);
  const matches = names.filter(n => n.toLowerCase().includes(typed.trim().toLowerCase()));

  const choose = (name: string) => {
    const i = addExercise(name, day);
    router.replace({ pathname: '/amrap/[i]', params: { i } });
  };

  return (
    <Screen footer={<Button label="Next" onPress={() => choose(findExercise(names, typed))} disabled={!typed.trim()} />}>
      <Text style={text.title}>Which exercise?</Text>
      <TextInput
        accessibilityLabel="Name of the exercise"
        style={styles.input}
        value={typed}
        onChangeText={setTyped}
        onSubmitEditing={() => typed.trim() && choose(findExercise(names, typed))}
        placeholder="Type any exercise"
        placeholderTextColor={ink.dim}
        autoFocus
        autoCapitalize="sentences"
        returnKeyType="next"
        maxLength={60}
      />
      {matches.map(name => (
        <Pressable
          key={name}
          accessibilityRole="button"
          onPress={() => choose(name)}
          style={({ pressed }) => [styles.row, pressed && styles.pressed]}
        >
          <Text style={text.body}>{name}</Text>
        </Pressable>
      ))}
    </Screen>
  );
}

const useStyles = themed(ink => ({
  input: { height: 64, marginTop: 16, marginBottom: 8, borderRadius: 12, paddingHorizontal: 16, backgroundColor: ink.open, color: ink.text, fontSize: 22 },
  row: { minHeight: 50, justifyContent: 'center' },
  pressed: { opacity: 0.5 },
}));
