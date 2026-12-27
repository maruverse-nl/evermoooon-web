import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { setBackgroundColorAsync } from 'expo-system-ui';
import { useEffect, useState } from 'react';
import { Appearance, Platform, Text, View } from 'react-native';
import { open, useGym } from '../store/gym';
import { themed, useInk, useMode } from '../ui/look';
import { useText } from '../ui/text';

export default function Layout() {
  const text = useText();
  const styles = useStyles();
  const ink = useInk();
  const mode = useMode();
  const { look } = useGym();
  const [ready, setReady] = useState(false);
  const [broken, setBroken] = useState('');

  useEffect(() => {
    open().then(() => setReady(true), e => setBroken(String(e?.message ?? e)));
  }, []);

  // pop-ups and the keyboard are drawn by Android and take their colours from here
  useEffect(() => {
    if (Platform.OS !== 'web') Appearance.setColorScheme(look ?? 'unspecified');
  }, [look]);
  useEffect(() => {
    setBackgroundColorAsync(ink.page);
  }, [ink]);

  if (!ready) {
    return (
      <View style={styles.wait}>
        {!!broken && <Text style={text.body}>Your log could not be opened. Nothing was changed. {broken}</Text>}
      </View>
    );
  }
  return (
    <>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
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

const useStyles = themed(ink => ({
  wait: { flex: 1, backgroundColor: ink.page, justifyContent: 'center', padding: 22 },
}));
