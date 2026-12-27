import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { block, pick } from '../gym/rotation';
import { setPlan, useGym } from '../store/gym';
import { dayInk, ink } from '../theme';
import { Button } from '../ui/Button';
import { Stepper } from '../ui/Stepper';

export default function Routine() {
  const { plan } = useGym();
  const { index } = block(plan);

  const add = () => {
    const id = Date.now().toString(36);
    setPlan({ ...plan, days: [...plan.days, { id, name: 'New day', slots: [] }] });
    router.push({ pathname: '/day/[id]', params: { id } });
  };

  return (
    <SafeAreaView edges={['bottom']} style={styles.screen}>
      <ScrollView>
        {plan.days.map((d, i) => (
          <Pressable
            key={d.id}
            accessibilityRole="button"
            style={({ pressed }) => [styles.day, pressed && styles.pressed]}
            onPress={() => router.push({ pathname: '/day/[id]', params: { id: d.id } })}
          >
            <View style={[styles.swatch, { backgroundColor: dayInk(i).fill }]} />
            <View style={styles.words}>
              <Text style={styles.name}>{d.name}</Text>
              <Text style={styles.dim}>{d.slots.map(s => pick(s, index)).join(', ') || 'No exercises yet'}</Text>
            </View>
          </Pressable>
        ))}
        <View style={styles.rest}>
          <Stepper
            label="Swap exercises every"
            value={plan.weeks}
            min={0}
            max={12}
            onChange={weeks => setPlan({ ...plan, weeks })}
            show={n => (n ? `${n} wk` : 'never')}
          />
          <Text style={styles.note}>If you change this, the weeks are counted again from your first workout.</Text>
          <Button label="Add a day" onPress={add} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  day: { flexDirection: 'row', gap: 14, paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: ink.rule },
  pressed: { opacity: 0.5 },
  swatch: { width: 8 },
  words: { flex: 1, gap: 4 },
  name: { color: ink.rubber, fontSize: 19, fontWeight: '700' },
  dim: { color: ink.dim, fontSize: 15, lineHeight: 21 },
  rest: { padding: 20 },
  note: { color: ink.dim, fontSize: 14, lineHeight: 20, marginBottom: 24 },
});
