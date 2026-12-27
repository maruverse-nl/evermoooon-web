import { StyleSheet, Text, View } from 'react-native';
import { perSide } from '../gym/plates';
import { ink } from '../theme';

const looks: Record<number, { height: number; width: number; backgroundColor: string }> = {
  25: { height: 44, width: 12, backgroundColor: ink.red },
  20: { height: 44, width: 10, backgroundColor: ink.blue },
  15: { height: 38, width: 9, backgroundColor: ink.yellow },
  10: { height: 32, width: 8, backgroundColor: ink.green },
  5: { height: 24, width: 7, backgroundColor: ink.white },
  2.5: { height: 18, width: 6, backgroundColor: ink.rubber },
  1.25: { height: 14, width: 5, backgroundColor: ink.dim },
};

export function Plates({ kg }: { kg: number }) {
  const load = perSide(kg);
  if (!load) return null;
  const { side, short } = load;
  return (
    <View style={styles.row}>
      <View style={styles.bar} importantForAccessibility="no-hide-descendants">
        <View style={styles.shaft} />
        <View style={styles.collar} />
        {side.map((p, i) => <View key={i} style={[styles.plate, looks[p]]} />)}
        <View style={styles.sleeve} />
      </View>
      <Text style={styles.words}>
        {side.length ? `${side.join(' + ')} per side, 20 kg bar` : 'Empty 20 kg bar'}
        {short > 0.01 && `, ${+short.toFixed(2)} kg left over`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, marginTop: 6 },
  bar: { flexDirection: 'row', alignItems: 'center', height: 46 },
  shaft: { width: 26, height: 5, backgroundColor: ink.dim },
  collar: { width: 4, height: 14, backgroundColor: ink.dim },
  plate: { marginLeft: 1, borderWidth: StyleSheet.hairlineWidth, borderColor: ink.rubber },
  sleeve: { width: 14, height: 8, backgroundColor: ink.dim },
  words: { flex: 1, color: ink.dim, fontSize: 14 },
});
