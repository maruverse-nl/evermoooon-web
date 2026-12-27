import { useKeepAwake } from 'expo-keep-awake';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, Vibration, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { clock } from '../gym/log';
import { ink } from '../theme';
import { Button } from './Button';
import { Round } from './Rest';
import { text } from './text';

const BREAK = 30;

type Props = {
  exercise: string;
  starts: number;
  reps: number;
  target?: number;
  onAdd: (n: number) => void;
  onDone: (secs: number) => void;
};

export function Count({ exercise, starts, reps, target, onAdd, onDone }: Props) {
  useKeepAwake();
  const [now, setNow] = useState(starts);
  useEffect(() => {
    const tick = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(tick);
  }, []);

  const [breakEnds, setBreakEnds] = useState<number>();
  const rest = breakEnds === undefined ? 0 : Math.max(0, Math.ceil((breakEnds - now) / 1000));
  const resting = rest > 0;
  useEffect(() => {
    if (breakEnds === undefined) return;
    const end = setTimeout(() => Vibration.vibrate([0, 400, 200, 400]), breakEnds - Date.now());
    return () => clearTimeout(end);
  }, [breakEnds]);

  const count = () => {
    setBreakEnds(undefined);
    onAdd(1);
  };
  const startBreak = () => {
    setNow(Date.now());
    setBreakEnds(Date.now() + BREAK * 1000);
  };

  const secs = Math.max(0, Math.floor((now - starts) / 1000));
  const compare =
    target === undefined ? '' : reps < target ? `${target - reps} to go to last time` : reps === target ? 'Same as last time' : `${reps - target} more than last time`;

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.screen}>
      <View style={styles.top}>
        <Text style={[text.heading, styles.name]}>{exercise}</Text>
        <Text style={styles.clock}>{clock(secs)}</Text>
      </View>
      {/* onPressIn: a sweaty thumb often slides, and a slid press never fires onPress */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Count a rep, now ${reps}`}
        onPressIn={count}
        android_disableSound
        style={({ pressed }) => [styles.pad, resting && styles.resting, pressed && styles.pressed]}
      >
        <Text style={[styles.reps, resting && styles.light]} adjustsFontSizeToFit numberOfLines={1}>{resting ? rest : reps}</Text>
        <Text style={[text.heading, resting && styles.light]}>{resting ? `Break, ${reps} reps so far` : 'Tap for every rep'}</Text>
        {(resting || !!compare) && (
          <Text style={[styles.compare, resting && styles.light]}>{resting ? 'Tap for your next rep to go on' : compare}</Text>
        )}
      </Pressable>
      <View style={styles.bottom}>
        <Round label="-1" name="1 rep less" onPress={() => onAdd(-1)} />
        <Round label="+5" name="5 reps more" onPress={() => onAdd(5)} />
        <View style={styles.wide}>
          <Button label={resting ? 'End break' : `${BREAK} s break`} onPress={resting ? () => setBreakEnds(undefined) : startBreak} quiet />
        </View>
      </View>
      <View style={styles.done}>
        <Button label="Done" onPress={() => onDone(secs)} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: ink.page },
  top: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 22, paddingVertical: 12 },
  name: { flex: 1 },
  clock: { color: ink.text, fontSize: 52, lineHeight: 62, fontWeight: '700', fontVariant: ['tabular-nums'] },
  pad: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: ink.done },
  pressed: { opacity: 0.8 },
  resting: { backgroundColor: ink.text },
  light: { color: ink.page },
  reps: { color: ink.text, fontSize: 200, lineHeight: 220, fontWeight: '700' },
  compare: { marginTop: 8, color: ink.text, fontSize: 20, lineHeight: 28 },
  bottom: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 22, paddingVertical: 12 },
  wide: { flex: 1 },
  done: { paddingHorizontal: 22, paddingBottom: 14 },
});
