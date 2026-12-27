import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, View } from 'react-native';
import { type Edge, SafeAreaView } from 'react-native-safe-area-context';
import { themed } from './look';

const HEADER = 90; // status bar plus the native header, which the keyboard padding doesn't know about

type Props = { children: ReactNode; footer?: ReactNode; edges?: Edge[] };

export function Screen({ children, footer, edges = ['bottom'] }: Props) {
  const styles = useStyles();
  return (
    <SafeAreaView style={styles.fill} edges={edges}>
      <KeyboardAvoidingView behavior="padding" keyboardVerticalOffset={HEADER} style={styles.fill}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
          {children}
        </ScrollView>
        {footer && <View style={styles.footer}>{footer}</View>}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const useStyles = themed(ink => ({
  fill: { flex: 1, backgroundColor: ink.page },
  content: { paddingHorizontal: 22, paddingBottom: 28 },
  footer: { paddingHorizontal: 22, paddingTop: 10, paddingBottom: 14 },
}));
