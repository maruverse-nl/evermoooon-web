import { Pressable, Text } from 'react-native';
import { type Look, setLook, useGym } from '../store/gym';
import { themed } from '../ui/look';
import { Screen } from '../ui/Screen';
import { useText } from '../ui/text';

const choices: { label: string; look?: Look }[] = [
  { label: 'Same as my phone' },
  { label: 'Light', look: 'light' },
  { label: 'Dark', look: 'dark' },
];

export default function LookScreen() {
  const text = useText();
  const styles = useStyles();
  const current = useGym().look;
  return (
    <Screen>
      <Text style={text.title}>Dark mode</Text>
      {choices.map(({ label, look }) => {
        const on = look === current;
        return (
          <Pressable
            key={label}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            onPress={() => setLook(look)}
            style={[styles.choice, on && styles.on]}
          >
            <Text style={[text.strong, on && styles.onText]}>{label}</Text>
          </Pressable>
        );
      })}
    </Screen>
  );
}

const useStyles = themed(ink => ({
  choice: { minHeight: 60, marginTop: 12, paddingHorizontal: 18, borderRadius: 12, justifyContent: 'center', backgroundColor: ink.open },
  on: { backgroundColor: ink.done },
  onText: { color: ink.onDone },
}));
