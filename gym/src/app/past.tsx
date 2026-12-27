import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { beginPast, useGym } from '../store/gym';
import { Button } from '../ui/Button';
import { themed } from '../ui/look';
import { Month } from '../ui/Month';
import { Screen } from '../ui/Screen';
import { useText } from '../ui/text';

export default function Past() {
  const text = useText();
  const styles = useStyles();
  const { plan } = useGym();
  const [date, setDate] = useState(() => new Date());
  const [dayId, setDayId] = useState<string>();
  const choices = [...plan.days, undefined];

  const next = () => {
    beginPast(date, plan.days.find(d => d.id === dayId));
    router.replace('/workout');
  };

  return (
    <Screen footer={<Button label="Next" onPress={next} />}>
      <Text style={text.title}>Log a past workout</Text>
      <Month chosen={date} onChoose={setDate} />
      <Text style={[text.heading, styles.which]}>Which workout?</Text>
      <View style={styles.choices}>
        {choices.map(day => {
          const on = dayId === day?.id;
          return (
            <Pressable
              key={day?.id ?? 'loose'}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              onPress={() => setDayId(day?.id)}
              style={[styles.choice, on && styles.on]}
            >
              <Text style={[text.strong, on && styles.onText]}>{day?.name ?? 'Something else'}</Text>
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}

const useStyles = themed(ink => ({
  which: { marginTop: 20 },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 },
  choice: { minHeight: 48, paddingHorizontal: 18, borderRadius: 24, justifyContent: 'center', backgroundColor: ink.open },
  on: { backgroundColor: ink.done },
  onText: { color: ink.onDone },
}));
