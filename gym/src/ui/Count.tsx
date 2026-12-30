import { useKeepAwake } from 'expo-keep-awake';
import { useEffect, useRef, useState } from 'react';
import { Keyboard, Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { clock, stepsFor } from '../gym/log';
import { Button } from './Button';
import { Custom } from './Custom';
import { themed, useInk } from './look';
import { Round } from './Rest';
import { Steps } from './Steps';
import { useText } from './text';

type Props = {
  exercise: string;
  starts: number;
  reps: number;
  round: number;
  kg: number;
  body?: boolean;
  step?: number;
  own?: boolean;
  onStep: (step?: number, own?: boolean) => void;
  nth: number;
  rounds?: number;
  want: string;
  onWant: (kg: string) => void;
  target?: number;
  onAdd: (n: number, round: 'new' | 'same') => void;
  onDone: (secs: number) => void;
};

export function Count({ exercise, starts, reps, round, kg, body, step, own, onStep, nth, rounds, want, onWant, target, onAdd, onDone }: Props) {
  const text = useText();
  const styles = useStyles();
  const ink = useInk();
  useKeepAwake();
  const [now, setNow] = useState(starts);
  useEffect(() => {
    const tick = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(tick);
  }, []);

  const [from, setFrom] = useState(starts); // moves forward by the length of every pause
  const [pausedAt, setPausedAt] = useState<number>();
  const paused = pausedAt !== undefined;
  const [custom, setCustom] = useState(false);
  const fresh = useRef(true); // the next rep opens a new round
  const seconds = (since: number, until: number) => Math.max(0, Math.floor((until - since) / 1000));
  const secs = seconds(from, pausedAt ?? now);

  const pause = () => {
    fresh.current = true;
    setNow(Date.now());
    setPausedAt(Date.now());
  };
  const count = () => {
    Keyboard.dismiss();
    if (paused) {
      setCustom(false);
      setFrom(from + Date.now() - pausedAt);
      setNow(Date.now());
      setPausedAt(undefined);
    }
    onAdd(1, fresh.current ? 'new' : 'same');
    fresh.current = false;
  };
  // During a pause these correct the round you just did.
  const correct = (n: number) => {
    const opens = fresh.current && !paused && n > 0;
    onAdd(n, opens ? 'new' : 'same');
    if (opens) fresh.current = false;
  };

  // Every round starts under 8, so going down is only offered once you pause.
  const steps = !body && (round > 12 || (paused && round > 0)) ? stepsFor(kg, round) : [];

  const compare =
    target === undefined ? '' : reps < target ? `${target - reps} to go to last time` : reps === target ? 'Same as last time' : `${reps - target} more than last time`;

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.screen}>
      <View style={styles.top}>
        <Text style={[text.heading, styles.name]}>{exercise}</Text>
        <Text style={styles.clock}>{clock(secs)}</Text>
      </View>
      {/* keeps its height when empty, so the pad never moves under your thumb */}
      <View style={styles.weight}>
        {body ? (
          <Text style={text.strong}>Body weight</Text>
        ) : paused && custom ? (
          <Custom kg={kg} step={own ? step : undefined} onChoose={s => onStep(s, true)} />
        ) : (
          <>
            {!(paused && steps.length) && <Text style={text.strong}>{steps.length ? 'Next round' : kg ? `${kg} kg` : ''}</Text>}
            {(paused || !!steps.length) && <Steps steps={steps} chosen={own ? undefined : step} onChoose={onStep} onCustom={paused ? () => setCustom(true) : undefined} />}
          </>
        )}
      </View>
      {paused && !body && (
        <View style={styles.weight}>
          <Text style={[text.strong, styles.name]}>Weight for your next round</Text>
          <TextInput
            accessibilityLabel="Weight for your next round"
            style={styles.want}
            value={want}
            onChangeText={onWant}
            placeholder="0"
            placeholderTextColor={ink.dim}
            keyboardType="decimal-pad"
            maxLength={6}
            selectTextOnFocus
          />
          <Text style={text.strong}>kg</Text>
        </View>
      )}
      {/* onPressIn: a sweaty thumb often slides, and a slid press never fires onPress */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Count a rep, now ${reps}`}
        onPressIn={count}
        android_disableSound
        style={({ pressed }) => [styles.pad, paused && styles.paused, pressed && styles.pressed]}
      >
        <Text style={[styles.reps, paused && styles.light]} adjustsFontSizeToFit numberOfLines={1}>{reps}</Text>
        <Text style={[text.heading, styles.onPad, paused && styles.light]}>{paused ? `Paused ${clock(seconds(pausedAt, now))}` : rounds && nth ? `Round ${nth} of ${Math.max(nth, rounds)}, ${round} ${round === 1 ? 'rep' : 'reps'}` : round < reps ? `${round} this round` : 'Tap for every rep'}</Text>
        {(paused || !!compare) && (
          <Text style={[styles.compare, paused && styles.light]}>{paused ? (rounds && nth >= rounds ? `All ${rounds} rounds done` : 'Tap for your next rep to go on') : compare}</Text>
        )}
      </Pressable>
      <View style={styles.bottom}>
        <Round label="-1" name="1 rep less" onPress={() => correct(-1)} />
        <Round label="+5" name="5 reps more" onPress={() => correct(5)} />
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
  weight: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 52, marginBottom: 12, paddingHorizontal: 22 },
  want: { width: 96, height: 52, padding: 0, borderRadius: 12, textAlign: 'center', backgroundColor: ink.open, color: ink.text, fontSize: 24, fontWeight: '700' },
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
