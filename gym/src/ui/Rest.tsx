import { useKeepAwake } from 'expo-keep-awake';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, Vibration, View } from 'react-native';
import { ink } from '../theme';
import { text } from './text';

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

type StartProps = { seconds: number; onChange: (seconds: number) => void; onStart: () => void };

export function RestStart({ seconds, onChange, onStart }: StartProps) {
  const change = (sign: string, name: string, to: number) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={name}
      disabled={to < 15 || to > 600}
      onPress={() => onChange(to)}
      style={({ pressed }) => [styles.round, pressed && styles.pressed]}
    >
      <Text style={text.heading}>{sign}</Text>
    </Pressable>
  );
  return (
    <View style={styles.row}>
      {change('-', '15 seconds shorter', seconds - 15)}
      <Pressable accessibilityRole="button" onPress={onStart} style={({ pressed }) => [styles.start, pressed && styles.pressed]}>
        <Text style={text.heading}>Rest {clock(seconds)}</Text>
      </Pressable>
      {change('+', '15 seconds longer', seconds + 15)}
    </View>
  );
}

type Props = { until: number; onLonger: () => void; onStop: () => void };

export function Rest({ until, onLonger, onStop }: Props) {
  useKeepAwake(); // with the screen off Android stops the countdown, and the phone wouldn't vibrate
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
    <View style={[styles.row, styles.running]}>
      <Text style={styles.time}>{over ? 'Go' : clock(left)}</Text>
      {!over && (
        <Pressable accessibilityRole="button" onPress={onLonger} style={styles.link}>
          <Text style={styles.linkText}>30 s longer</Text>
        </Pressable>
      )}
      <Pressable accessibilityRole="button" onPress={onStop} style={styles.link}>
        <Text style={styles.linkText}>{over ? 'Close' : 'Stop'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 60, marginBottom: 10 },
  round: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center', backgroundColor: ink.open },
  start: { flex: 1, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center', backgroundColor: ink.open },
  pressed: { opacity: 0.5 },
  running: { borderRadius: 30, paddingLeft: 26, paddingRight: 14, backgroundColor: ink.text },
  time: { flex: 1, color: ink.page, fontSize: 34, fontWeight: '700', fontVariant: ['tabular-nums'] },
  link: { height: 60, paddingHorizontal: 10, justifyContent: 'center' },
  linkText: { color: ink.page, fontSize: 17, fontWeight: '500' },
});
