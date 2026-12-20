import { useMemo } from 'react';

import { Nightstand } from '../../modules/nightstand-native';

/** The next alarm set in any clock app, re-read whenever `now` changes. Null if none or not on Android. */
export function useNextAlarm(now: Date): Date | null {
  const minute = Math.floor(now.getTime() / 60000);
  return useMemo(() => {
    const ms = Nightstand?.getNextAlarm() ?? null;
    return ms ? new Date(ms) : null;
    // Re-read once a minute, not on every second tick.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [minute]);
}
