import { useKeepAwake } from 'expo-keep-awake';
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { clock } from '../gym/log';
import { Button } from './Button';
import { themed } from './look';
import { Round } from './Rest';
import { useText } from './text';

type Props = {
  exercise: string;
  starts: number;
  reps: number;
  target?: number;
  onAdd: (n: number) => void;
  onDone: (secs: number) => void;
};

export function Count({ exercise, starts, reps, target, onAdd, onDone }: Props) {
  const text = useText();
  const styles = useStyles();
  useKeepAwake();
  const [now, setNow] = useState(starts);
  useEffect(() => {
    const tick = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(tick);
  }, []);

  const [from, setFrom] = useState(starts); // moves forward by the length of every pause
  const [pausedAt, setPausedAt] = useState<number>();
  const paused = pausedAt !== undefined;
  const seconds = (since: number, until: number) => Math.max(0, Math.floor((until - since) / 1000));
  const secs = seconds(from, pausedAt ?? now);

  const pause = () => {
    setNow(Date.now());
    setPausedAt(Date.now());
  };
  const count = () => {
    if (paused) {
      setFrom(from + Date.now() - pausedAt);
      setNow(Date.now());
      setPausedAt(undefined);
    }
    onAdd(1);
  };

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
        style={({ pressed }) => [styles.pad, paused && styles.paused, pressed && styles.pressed]}
      >
        <Text style={[styles.reps, paused && styles.light]} adjustsFontSizeToFit numberOfLines={1}>{reps}</Text>
        <Text style={[text.heading, styles.onPad, paused && styles.light]}>{paused ? `Paused ${clock(seconds(pausedAt, now))}` : 'Tap for every rep'}</Text>
        {(paused || !!compare) && (
          <Text style={[styles.compare, paused && styles.light]}>{paused ? 'Tap for your next rep to go on' : compare}</Text>
        )}
      </Pressable>
      <View style={styles.bottom}>
        <Round label="-1" name="1 rep less" onPress={() => onAdd(-1)} />
        <Round label="+5" name="5 reps more" onPress={() => onAdd(5)} />
        <View style={styles.wide}>
          <Button label="Pause" onPress={pause} disabled={paused} quiet />
        </View>
      </View>
      <View style={styles.done}>
        <Button label="Done" onPress={() => onDone(secs)} />
      </View>
    </SafeAreaView>
  );
}

const useStyles = themed(ink => ({
  screen: { flex: 1, backgroundColor: ink.page },
  top: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 22, paddingVertical: 12 },
  name: { flex: 1 },
  clock: { color: ink.text, fontSize: 52, lineHeight: 62, fontWeight: '700', fontVariant: ['tabular-nums'] },
  pad: { flex: 1, marginHorizontal: 22, paddingHorizontal: 16, borderRadius: 32, alignItems: 'center', justifyContent: 'center', backgroundColor: ink.done },
  pressed: { opacity: 0.8 },
  paused: { backgroundColor: ink.strong },
  onPad: { color: ink.onDone },
  light: { color: ink.onStrong },
  reps: { color: ink.onDone, fontSize: 200, lineHeight: 220, fontWeight: '700' },
  compare: { marginTop: 8, textAlign: 'center', color: ink.onDone, fontSize: 20, lineHeight: 28 },
  bottom: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 22, paddingVertical: 12 },
  wide: { flex: 1 },
  done: { paddingHorizontal: 22, paddingBottom: 14 },
}));
