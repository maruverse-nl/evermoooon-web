import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { beginPast, useGym } from '../store/gym';
import { Button } from '../ui/Button';
import { Days } from '../ui/Days';
import { Month } from '../ui/Month';
import { Screen } from '../ui/Screen';
import { useText } from '../ui/text';

export default function Past() {
  const text = useText();
  const { plan } = useGym();
  const [date, setDate] = useState(() => new Date());
  const [dayId, setDayId] = useState<string>();

  const next = () => {
    beginPast(date, plan.days.find(d => d.id === dayId));
    router.replace('/workout');
  };

  return (
    <Screen footer={<Button label="Next" onPress={next} disabled={!dayId} />}>
      <Text style={text.title}>Log a past workout</Text>
      <Month chosen={date} onChoose={setDate} />
      <Text style={[text.heading, styles.which]}>Which workout?</Text>
      <Days days={plan.days} chosen={dayId} onChoose={day => setDayId(day.id)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  which: { marginTop: 20 },
});
