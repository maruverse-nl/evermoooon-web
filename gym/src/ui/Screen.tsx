import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { type Edge, SafeAreaView } from 'react-native-safe-area-context';
import { ink } from '../theme';

const HEADER = 90; // status bar plus the native header, which the keyboard padding doesn't know about

type Props = { children: ReactNode; footer?: ReactNode; edges?: Edge[] };

export const Screen = ({ children, footer, edges = ['bottom'] }: Props) => (
  <SafeAreaView style={styles.fill} edges={edges}>
    <KeyboardAvoidingView behavior="padding" keyboardVerticalOffset={HEADER} style={styles.fill}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        {children}
      </ScrollView>
      {footer && <View style={styles.footer}>{footer}</View>}
    </KeyboardAvoidingView>
  </SafeAreaView>
);

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: ink.page },
  content: { paddingHorizontal: 22, paddingBottom: 28 },
  footer: { paddingHorizontal: 22, paddingTop: 10, paddingBottom: 14 },
});
