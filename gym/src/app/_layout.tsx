import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { open } from '../store/gym';
import { condensed, ink } from '../theme';

export default function Layout() {
  const [ready, setReady] = useState(false);
  const [broken, setBroken] = useState('');

  useEffect(() => {
    open().then(() => setReady(true), e => setBroken(String(e?.message ?? e)));
  }, []);

  if (!ready) {
    return (
      <View style={styles.wait}>
        {!!broken && <Text style={styles.text}>Your log could not be opened. Nothing was changed. {broken}</Text>}
      </View>
    );
  }
  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: ink.floor },
          headerTintColor: ink.rubber,
          headerTitleStyle: { fontFamily: condensed, fontWeight: '700', fontSize: 22 },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: ink.floor },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="workout" options={{ title: '' }} />
        <Stack.Screen name="progress" options={{ title: 'Progress' }} />
        <Stack.Screen name="routine" options={{ title: 'Routine' }} />
        <Stack.Screen name="day/[id]" options={{ title: '' }} />
        <Stack.Screen name="exercise/[name]" options={{ title: '' }} />
      </Stack>
    </>
  );
}

const styles = StyleSheet.create({
  wait: { flex: 1, backgroundColor: ink.floor, justifyContent: 'center', padding: 24 },
  text: { color: ink.rubber, fontSize: 17, lineHeight: 24 },
});
