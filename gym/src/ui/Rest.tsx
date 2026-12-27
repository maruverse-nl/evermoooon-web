import { useKeepAwake } from 'expo-keep-awake';
import { useEffect, useState } from 'react';
import { Pressable, Text, Vibration, View } from 'react-native';
import { clock } from '../gym/log';
import { themed } from './look';
import { useText } from './text';

export function Round({ label, name, onPress }: { label: string; name: string; onPress: () => void }) {
  const text = useText();
  const styles = useStyles();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={name} onPress={onPress} style={({ pressed }) => [styles.round, pressed && styles.pressed]}>
      <Text style={text.heading}>{label}</Text>
    </Pressable>
  );
}

type StartProps = { seconds: number; onChange: (seconds: number) => void; onStart: () => void };

export function RestStart({ seconds, onChange, onStart }: StartProps) {
  const text = useText();
  const styles = useStyles();
  return (
    <View style={styles.row}>
      <Round label="-" name="15 seconds shorter" onPress={() => onChange(Math.max(15, seconds - 15))} />
      <Pressable accessibilityRole="button" onPress={onStart} style={({ pressed }) => [styles.start, pressed && styles.pressed]}>
        <Text style={text.heading}>Rest {clock(seconds)}</Text>
      </Pressable>
      <Round label="+" name="15 seconds longer" onPress={() => onChange(Math.min(600, seconds + 15))} />
    </View>
  );
}

type Props = { until: number; onLonger: () => void; onStop: () => void };

export function Rest({ until, onLonger, onStop }: Props) {
  const styles = useStyles();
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

const useStyles = themed(ink => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 60, marginBottom: 10 },
  round: { minWidth: 64, height: 60, borderRadius: 30, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: ink.open },
  start: { flex: 1, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center', backgroundColor: ink.open },
  pressed: { opacity: 0.5 },
  running: { borderRadius: 30, paddingLeft: 26, paddingRight: 14, backgroundColor: ink.strong },
  time: { flex: 1, color: ink.onStrong, fontSize: 34, fontWeight: '700', fontVariant: ['tabular-nums'] },
  link: { height: 60, paddingHorizontal: 10, justifyContent: 'center' },
  linkText: { color: ink.onStrong, fontSize: 17, fontWeight: '500' },
}));
