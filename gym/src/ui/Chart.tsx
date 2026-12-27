import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Path, Text as SvgText } from 'react-native-svg';
import { useInk } from './look';
import { shortDate } from './text';

type Point = { at: number; value: number };

const HEIGHT = 230;
const TOP = 45;
const FLOOR = 180;
const EDGE = 28;
const LABEL = 72; // room one label needs

export function Chart({ points, unit }: { points: Point[]; unit: string }) {
  const ink = useInk();
  const [width, setWidth] = useState(0);
  const [chosen, setChosen] = useState(points.length - 1);

  const values = points.map(p => p.value);
  const [low, high] = [Math.min(...values), Math.max(...values)];
  const [first, last] = [points[0].at, points[points.length - 1].at];
  const x = (p: Point) => EDGE + ((p.at - first) / (last - first || 1)) * (width - 2 * EDGE);
  const y = (p: Point) => (high === low ? (TOP + FLOOR) / 2 : FLOOR - ((p.value - low) / (high - low)) * (FLOOR - TOP));

  const labelled: Point[] = [];
  for (const p of [points[chosen], points[0], points[points.length - 1], ...points]) {
    if (p && labelled.every(l => Math.abs(x(l) - x(p)) >= LABEL)) labelled.push(p);
  }

  const touch = (px: number) => {
    const gaps = points.map(p => Math.abs(x(p) - px));
    setChosen(gaps.indexOf(Math.min(...gaps)));
  };

  return (
    <View
      accessible
      accessibilityLabel={`From ${values[0]} to ${values[values.length - 1]} ${unit} in ${points.length} workouts`}
      onLayout={e => setWidth(e.nativeEvent.layout.width)}
      onStartShouldSetResponder={() => true}
      onResponderGrant={e => touch(e.nativeEvent.locationX)}
      onResponderMove={e => touch(e.nativeEvent.locationX)}
    >
      <Svg width={width} height={HEIGHT} pointerEvents="none">
        <Path
          d={points.map((p, i) => `${i ? 'L' : 'M'}${x(p)} ${y(p)}`).join('')}
          stroke={ink.text}
          strokeWidth={3}
          strokeLinejoin="round"
          fill="none"
        />
        {labelled.map(p => <Circle key={p.at} cx={x(p)} cy={y(p)} r={9} fill={ink.done} stroke={ink.text} strokeWidth={3} />)}
        {labelled.map(p => (
          <SvgText key={p.at} x={x(p)} y={y(p) - 20} fontSize={17} fontWeight="700" fill={ink.text} textAnchor="middle">
            {`${p.value} ${unit}`}
          </SvgText>
        ))}
        {labelled.map(p => (
          <SvgText key={p.at} x={x(p)} y={HEIGHT - 8} fontSize={16} fill={ink.dim} textAnchor="middle">{shortDate(p.at)}</SvgText>
        ))}
      </Svg>
    </View>
  );
}
