import { Pressable, Text, View } from 'react-native';
import { OTHER } from '../gym/log';
import type { Day } from '../gym/types';
import { themed } from './look';
import { useText } from './text';

type Choice = Pick<Day, 'id' | 'name'>;
type Props = { days: Day[]; chosen?: string; onChoose: (day: Choice) => void };

export function Days({ days, chosen, onChoose }: Props) {
  const text = useText();
  const styles = useStyles();
  const choices = [...days.map(({ id, name, short }) => ({ id, name, label: short })), { ...OTHER, label: 'Other' }];
  return (
    <View style={styles.choices}>
      {choices.map(({ id, name, label }) => {
        const on = chosen === id;
        return (
          <Pressable
            key={id}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            onPress={() => onChoose({ id, name })}
            style={[styles.choice, on && styles.on]}
          >
            <Text style={[text.strong, on && styles.onText]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = themed(ink => ({
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10, marginBottom: 12 },
  choice: { minHeight: 48, paddingHorizontal: 15, borderRadius: 24, justifyContent: 'center', backgroundColor: ink.open },
  on: { backgroundColor: ink.done },
  onText: { color: ink.onDone },
}));
