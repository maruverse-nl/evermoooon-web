import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, TextInput } from 'react-native';
import { changeSlots, useGym } from '../../store/gym';
import { ink } from '../../theme';
import { Button, TextLink } from '../../ui/Button';
import { Screen } from '../../ui/Screen';
import { text } from '../../ui/text';

export default function EditSlot() {
  const { id, day } = useLocalSearchParams<{ id: string; day: string }>();
  const slot = useGym().plan.days.find(d => d.id === day)?.slots.find(s => s.id === id);
  const [typed, setTyped] = useState(slot?.options.join('\n') ?? '');
  const options = typed.split('\n').map(o => o.trim()).filter(Boolean);

  const save = () => {
    changeSlots(day, slots => slots.map(s => (s.id === id ? { ...s, options } : s)));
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
          <TextLink label="Remove from routine" onPress={remove} danger />
        </>
      }
    >
      <Text style={text.title}>Change exercise</Text>
      <Text style={text.dim}>
        One exercise per line. You do the top one now. Every four weeks the next one takes over.
      </Text>
      <TextInput
        accessibilityLabel="Exercises, one per line"
        style={styles.input}
        multiline
        value={typed}
        onChangeText={setTyped}
        textAlignVertical="top"
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  input: { marginTop: 18, minHeight: 150, borderRadius: 12, padding: 16, backgroundColor: ink.open, color: ink.text, fontSize: 18, lineHeight: 30 },
});
