import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { block, pick } from '../../gym/rotation';
import type { Slot } from '../../gym/types';
import { changeDay, setPlan, useGym } from '../../store/gym';
import { ink } from '../../theme';
import { Button } from '../../ui/Button';
import { SlotForm } from '../../ui/SlotForm';

export default function EditDay() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { plan } = useGym();
  const [opened, setOpened] = useState<string>();
  const day = plan.days.find(d => d.id === id);
  if (!day) return <Text style={styles.gone}>This day is no longer in your routine.</Text>;

  const { index } = block(plan);
  const setSlots = (change: (slots: Slot[]) => Slot[]) => changeDay(id, d => ({ ...d, slots: change(d.slots) }));

  const move = (from: number, to: number) =>
    setSlots(slots => {
      const next = [...slots];
      next.splice(to, 0, ...next.splice(from, 1));
      return next;
    });
  const add = () => {
    const slotId = Date.now().toString(36);
    setSlots(slots => [...slots, { id: slotId, sets: 3, low: 8, high: 12, rest: 90, options: ['New exercise'] }]);
    setOpened(slotId);
  };
  const removeDay = () =>
    Alert.alert(`Remove ${day.name}?`, 'Workouts you already logged stay in Progress.', [
      { text: 'Keep', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => {
          router.back();
          setPlan({ ...plan, days: plan.days.filter(d => d.id !== id) });
        },
      },
    ]);

  return (
    <SafeAreaView edges={['bottom']} style={styles.screen}>
      <Stack.Screen options={{ title: day.name || 'Day' }} />
      <KeyboardAvoidingView behavior="padding" keyboardVerticalOffset={90} style={styles.screen}>
        <ScrollView keyboardShouldPersistTaps="handled">
          <TextInput
            accessibilityLabel="Name of this day"
            style={styles.name}
            defaultValue={day.name}
            onChangeText={text => text.trim() && changeDay(id, d => ({ ...d, name: text.trim() }))}
          />
          {day.slots.map((slot, i) => (
            <View key={slot.id} style={styles.slot}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: opened === slot.id }}
                style={styles.top}
                onPress={() => setOpened(opened === slot.id ? undefined : slot.id)}
              >
                <Text style={styles.exercise}>{pick(slot, index)}</Text>
                <Text style={styles.dim}>{slot.sets} × {slot.low}-{slot.high}</Text>
              </Pressable>
              {opened === slot.id && (
                <SlotForm
                  slot={slot}
                  onChange={next => setSlots(slots => slots.map(s => (s.id === slot.id ? next : s)))}
                  onRemove={() => setSlots(slots => slots.filter(s => s.id !== slot.id))}
                  onUp={i > 0 ? () => move(i, i - 1) : undefined}
                  onDown={i < day.slots.length - 1 ? () => move(i, i + 1) : undefined}
                />
              )}
            </View>
          ))}
          <View style={styles.foot}>
            <Button label="Add an exercise" onPress={add} />
            <Pressable accessibilityRole="button" style={styles.remove} onPress={removeDay}>
              <Text style={styles.removeText}>Remove this day</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  gone: { color: ink.rubber, fontSize: 17, padding: 20 },
  name: { marginHorizontal: 20, marginBottom: 12, height: 52, borderWidth: 1, borderColor: ink.rubber, backgroundColor: ink.white, paddingHorizontal: 14, fontSize: 18, color: ink.rubber },
  slot: { borderBottomWidth: 1, borderBottomColor: ink.rule },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 58, paddingHorizontal: 20 },
  exercise: { flex: 1, color: ink.rubber, fontSize: 17, fontWeight: '600' },
  dim: { color: ink.dim, fontSize: 15 },
  foot: { padding: 20, gap: 8 },
  remove: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  removeText: { color: ink.red, fontSize: 16, fontWeight: '700' },
});
