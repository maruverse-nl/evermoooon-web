import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, Vibration, View } from 'react-native';
import { condensed, ink } from '../theme';

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

type Props = { until: number; onMore: () => void; onDone: () => void };

export function Rest({ until, onMore, onDone }: Props) {
  const [now, setNow] = useState(() => Date.now());
  const left = Math.max(0, Math.ceil((until - now) / 1000));
  const over = left === 0;

  useEffect(() => {
    const tick = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(tick);
  }, []);

  useEffect(() => {
    if (over) Vibration.vibrate([0, 400, 200, 400]);
  }, [over]);

  return (
    <View style={[styles.bar, over && styles.over]}>
      <Text style={styles.time}>{over ? 'Next set' : clock(left)}</Text>
      {!over && (
        <Pressable accessibilityRole="button" onPress={onMore} style={styles.button}>
          <Text style={styles.label}>+30 s</Text>
        </Pressable>
      )}
      <Pressable accessibilityRole="button" onPress={onDone} style={styles.button}>
        <Text style={styles.label}>{over ? 'Close' : 'Skip'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', backgroundColor: ink.rubber, paddingLeft: 20, paddingRight: 8, height: 68 },
  over: { backgroundColor: ink.green },
  time: { flex: 1, color: ink.white, fontFamily: condensed, fontWeight: '700', fontSize: 36, fontVariant: ['tabular-nums'] },
  button: { minWidth: 64, height: 52, alignItems: 'center', justifyContent: 'center' },
  label: { color: ink.white, fontSize: 16, fontWeight: '600' },
});
