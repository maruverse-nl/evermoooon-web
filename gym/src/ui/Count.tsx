import { useKeepAwake } from 'expo-keep-awake';
import { useEffect, useEffectEvent, useState } from 'react';
import { Pressable, StyleSheet, Text, Vibration, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ink } from '../theme';
import { clock, Round } from './Rest';
import { text } from './text';

type Props = {
  exercise: string;
  starts: number;
  ends: number;
  reps: number;
  target?: number;
  onAdd: (n: number) => void;
  onOver: () => void;
};

const buzz = { ready: 0, run: 400, last: 150, over: [0, 600, 200, 600] };

export function Count({ exercise, starts, ends, reps, target, onAdd, onOver }: Props) {
  useKeepAwake();
  const [now, setNow] = useState(() => Date.now());
  const stage = now < starts ? 'ready' : now >= ends ? 'over' : ends - now <= 10_000 ? 'last' : 'run';
  const seconds = Math.ceil(((stage === 'ready' ? starts : ends) - now) / 1000);

  const over = useEffectEvent(onOver);
  useEffect(() => {
    const tick = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(tick);
  }, []);
  useEffect(() => {
    if (stage !== 'ready') Vibration.vibrate(buzz[stage]);
    if (stage === 'over') over();
  }, [stage]);

  const last = stage === 'last';
  const colour = last && styles.light;
  const compare =
    target === undefined ? '' : reps < target ? `${target - reps} to go to last time` : reps === target ? 'Same as last time' : `${reps - target} more than last time`;

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.screen}>
      <View style={styles.top}>
        <Text style={text.heading}>{exercise}</Text>
        <Text style={styles.clock}>{clock(Math.max(0, seconds))}</Text>
      </View>
      {/* onPressIn: a sweaty thumb often slides, and a slid press never fires onPress */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Count a rep, now ${reps}`}
        disabled={stage === 'ready'}
        onPressIn={() => onAdd(1)}
        android_disableSound
        style={({ pressed }) => [styles.pad, stage === 'ready' && styles.ready, last && styles.last, pressed && styles.pressed]}
      >
        <Text style={[styles.reps, colour]} adjustsFontSizeToFit numberOfLines={1}>{stage === 'ready' ? seconds : reps}</Text>
        <Text style={[text.heading, colour]}>{stage === 'ready' ? 'Get ready' : last ? 'Last 10 seconds' : 'Tap for every rep'}</Text>
        {stage !== 'ready' && !!compare && <Text style={[styles.compare, colour]}>{compare}</Text>}
      </Pressable>
      <View style={styles.adjust}>
        <Round label="-1" name="1 rep less" onPress={() => onAdd(-1)} />
        <Round label="+5" name="5 reps more" onPress={() => stage !== 'ready' && onAdd(5)} />
        <Round label="+10" name="10 reps more" onPress={() => stage !== 'ready' && onAdd(10)} />
        <Round label="Stop" name="Stop early" onPress={onOver} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: ink.page },
  top: { paddingHorizontal: 22, paddingTop: 16 },
  clock: { color: ink.text, fontSize: 84, lineHeight: 96, fontWeight: '700', fontVariant: ['tabular-nums'] },
  pad: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: ink.done },
  ready: { backgroundColor: ink.open },
  last: { backgroundColor: ink.text },
  pressed: { opacity: 0.8 },
  light: { color: ink.page },
  reps: { color: ink.text, fontSize: 200, lineHeight: 220, fontWeight: '700' },
  compare: { marginTop: 8, color: ink.text, fontSize: 20 },
  adjust: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 22, paddingVertical: 16 },
});
