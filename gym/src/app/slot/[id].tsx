import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text, TextInput } from 'react-native';
import { addSlot, changeSlots, useGym } from '../../store/gym';
import { Button, TextLink } from '../../ui/Button';
import { themed } from '../../ui/look';
import { Screen } from '../../ui/Screen';
import { useText } from '../../ui/text';

export default function EditSlot() {
  const text = useText();
  const styles = useStyles();
  const { id, day } = useLocalSearchParams<{ id: string; day: string }>();
  const isNew = id === 'new';
  const slot = useGym().plan.days.find(d => d.id === day)?.slots.find(s => s.id === id);
  const [typed, setTyped] = useState(slot?.options.join('\n') ?? '');
  const options = typed.split('\n').map(o => o.trim()).filter(Boolean);

  const save = () => {
    if (isNew) addSlot(day, options);
    else changeSlots(day, slots => slots.map(s => (s.id === id ? { ...s, options } : s)));
    router.back();
  };
  const remove = () => {
    router.back();
    changeSlots(day, slots => slots.filter(s => s.id !== id));
  };

  return (
    <Screen
      footer={
        <>
          <Button label="Save" onPress={save} disabled={!options.length} />
          {!isNew && <TextLink label="Remove from routine" onPress={remove} danger />}
        </>
      }
    >
      <Text style={text.title}>{isNew ? 'Add an exercise' : 'Change exercise'}</Text>
      <Text style={text.dim}>
        Type the exercise you do now. If you want to swap it after four weeks, put the next one on the line below.
      </Text>
      <TextInput
        accessibilityLabel="Exercises, one per line"
        style={styles.input}
        multiline
        autoFocus={isNew}
        value={typed}
        onChangeText={setTyped}
        textAlignVertical="top"
      />
    </Screen>
  );
}

const useStyles = themed(ink => ({
  input: { marginTop: 18, minHeight: 150, borderRadius: 12, padding: 16, backgroundColor: ink.open, color: ink.text, fontSize: 18, lineHeight: 30 },
}));
