import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

// Android keeps the app alive for days, so "this week" has to be read again on return.
export function useNow() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const sub = AppState.addEventListener('change', s => s === 'active' && setNow(Date.now()));
    return () => sub.remove();
  }, []);
  return now;
}
