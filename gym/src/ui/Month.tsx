import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { themed } from './look';
import { longDate, useText } from './text';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function Month({ chosen, onChoose }: { chosen: Date; onChoose: (date: Date) => void }) {
  const text = useText();
  const styles = useStyles();
  const today = new Date();
  const [first, setFirst] = useState(new Date(chosen.getFullYear(), chosen.getMonth(), 1));
  const [year, month] = [first.getFullYear(), first.getMonth()];
  const blanks = (first.getDay() + 6) % 7;
  const length = new Date(year, month + 1, 0).getDate();
  const cells = Array.from({ length: Math.ceil((blanks + length) / 7) * 7 }, (_, i) => new Date(year, month, i - blanks + 1));
  const turn = (by: number) => setFirst(new Date(year, month + by, 1));
  const arrow = (label: string, name: string, by: number, off = false) => (
    <Pressable accessibilityRole="button" accessibilityLabel={name} disabled={off} onPress={() => turn(by)} style={styles.arrow}>
      <Text style={[text.heading, off && styles.off]}>{label}</Text>
    </Pressable>
  );

  return (
    <View>
      <View style={styles.top}>
        {arrow('<', 'Month before', -1)}
        <Text style={text.strong}>{first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</Text>
        {arrow('>', 'Month after', 1, new Date(year, month + 1, 1) > today)}
      </View>
      <View style={styles.grid}>
        {DAYS.map(d => <Text key={d} style={[styles.cell, styles.weekday]}>{d}</Text>)}
        {cells.map(date => {
          if (date.getMonth() !== month) return <View key={date.getTime()} style={styles.cell} />;
          const on = date.toDateString() === chosen.toDateString();
          return (
            <Pressable
              key={date.getTime()}
              accessibilityRole="button"
              accessibilityLabel={longDate(date)}
              accessibilityState={{ selected: on }}
              disabled={date > today}
              onPress={() => onChoose(date)}
              style={[styles.cell, styles.day, on && styles.on]}
            >
              <Text style={[text.body, on && styles.onText, date > today && styles.off]}>{date.getDate()}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const useStyles = themed(ink => ({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 },
  arrow: { width: 56, height: 48, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: '14.28%' },
  weekday: { textAlign: 'center', color: ink.dim, fontSize: 16, marginBottom: 4 },
  day: { height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  on: { backgroundColor: ink.done },
  onText: { color: ink.onDone },
  off: { color: ink.off },
}));
