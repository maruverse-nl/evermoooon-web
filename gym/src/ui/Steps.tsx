import { Pressable, Text, View } from 'react-native';
import { themed } from './look';
import { useText } from './text';

type Props = { steps: number[]; chosen?: number; onChoose: (step?: number) => void; onCustom?: () => void };

export function Steps({ steps, chosen, onChoose, onCustom }: Props) {
  const text = useText();
  const styles = useStyles();
  return (
    <View style={styles.row}>
      {steps.map(step => {
        const on = chosen === step;
        const label = `${step > 0 ? '+' : ''}${step} kg`;
        return (
          <Pressable
            key={step}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            onPress={() => onChoose(on ? undefined : step)}
            style={[styles.step, on && styles.on]}
          >
            <Text numberOfLines={1} adjustsFontSizeToFit style={[text.strong, on && styles.onText]}>{label}</Text>
          </Pressable>
        );
      })}
      {onCustom && (
        <Pressable accessibilityRole="button" onPress={onCustom} style={styles.step}>
          <Text numberOfLines={1} adjustsFontSizeToFit style={text.strong}>Custom</Text>
        </Pressable>
      )}
    </View>
  );
}

const useStyles = themed(ink => ({
  row: { flex: 1, flexDirection: 'row', gap: 6 },
  step: { flex: 1, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', backgroundColor: ink.open },
  on: { backgroundColor: ink.done },
  onText: { color: ink.onDone },
}));
