import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';
import { condensed, ink } from '../theme';

type Point = { at: number; value: number };
const day = (at: number) => new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

const HEIGHT = 200;
const LEFT = 40;
const RIGHT = 14;
const TOP = 14;
const BOTTOM = 26;

export function Chart({ points, unit }: { points: Point[]; unit: string }) {
  const [width, setWidth] = useState(0);
  const [touched, setTouched] = useState(points.length - 1);
  const chosen = points[Math.min(touched, points.length - 1)];

  const values = points.map(p => p.value);
  const low = Math.min(...values);
  const high = Math.max(...values);
  const room = Math.max((high - low) * 0.15, 1);
  const [from, to] = [Math.max(0, low - room), high + room];
  const [first, last] = [points[0].at, points[points.length - 1].at];

  const x = (at: number) => LEFT + ((at - first) / (last - first || 1)) * (width - LEFT - RIGHT);
  const y = (v: number) => TOP + (1 - (v - from) / (to - from)) * (HEIGHT - TOP - BOTTOM);
  const levels = [...new Set([low, high])];

  const touch = (px: number) => {
    const gaps = points.map(p => Math.abs(x(p.at) - px));
    setTouched(gaps.indexOf(Math.min(...gaps)));
  };

  return (
    <View>
      <Text style={styles.value}>{+chosen.value.toFixed(2)} {unit}</Text>
      <Text style={styles.when}>best set on {day(chosen.at)}</Text>
      {points.length > 1 && (
        <View
          accessible
          accessibilityLabel={`From ${values[0]} to ${values[values.length - 1]} ${unit} in ${points.length} workouts`}
          onLayout={e => setWidth(e.nativeEvent.layout.width)}
          onStartShouldSetResponder={() => true}
          onMoveShouldSetResponder={() => true}
          onResponderGrant={e => touch(e.nativeEvent.locationX)}
          onResponderMove={e => touch(e.nativeEvent.locationX)}
        >
          <Svg width={width} height={HEIGHT} pointerEvents="none">
            {levels.map(v => <Line key={v} x1={LEFT} x2={width - RIGHT} y1={y(v)} y2={y(v)} stroke={ink.rule} />)}
            {levels.map(v => (
              <SvgText key={v} x={LEFT - 8} y={y(v) + 4} fontSize={12} fill={ink.dim} textAnchor="end">
                {+v.toFixed(2)}
              </SvgText>
            ))}
            <SvgText x={LEFT} y={HEIGHT - 6} fontSize={12} fill={ink.dim}>{day(first)}</SvgText>
            <SvgText x={width - RIGHT} y={HEIGHT - 6} fontSize={12} fill={ink.dim} textAnchor="end">{day(last)}</SvgText>
            <Path
              d={points.map((p, i) => `${i ? 'L' : 'M'}${x(p.at)} ${y(p.value)}`).join('')}
              stroke={ink.blue}
              strokeWidth={2}
              strokeLinejoin="round"
              fill="none"
            />
            <Circle cx={x(chosen.at)} cy={y(chosen.value)} r={6} fill={ink.blue} stroke={ink.floor} strokeWidth={2} />
          </Svg>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  value: { color: ink.rubber, fontFamily: condensed, fontWeight: '700', fontSize: 44 },
  when: { color: ink.dim, fontSize: 15, marginBottom: 12 },
});
