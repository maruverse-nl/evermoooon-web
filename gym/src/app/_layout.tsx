import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { open } from '../store/gym';
import { ink } from '../theme';
import { text } from '../ui/text';

export default function Layout() {
  const [ready, setReady] = useState(false);
  const [broken, setBroken] = useState('');

  useEffect(() => {
    open().then(() => setReady(true), e => setBroken(String(e?.message ?? e)));
  }, []);

  if (!ready) {
    return (
      <View style={styles.wait}>
        {!!broken && <Text style={text.body}>Your log could not be opened. Nothing was changed. {broken}</Text>}
      </View>
    );
  }
  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          title: '',
          headerStyle: { backgroundColor: ink.page },
          headerTintColor: ink.text,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: ink.page },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}

const styles = StyleSheet.create({
  wait: { flex: 1, backgroundColor: ink.page, justifyContent: 'center', padding: 22 },
});
