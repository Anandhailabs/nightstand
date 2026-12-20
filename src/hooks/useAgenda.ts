import * as Calendar from 'expo-calendar';
import { useEffect, useState } from 'react';

export interface AgendaItem {
  id: string;
  title: string;
  start: Date;
  allDay: boolean;
  location?: string;
}

export type AgendaState =
  | { status: 'loading' }
  | { status: 'denied' }
  | { status: 'error' }
  | { status: 'ready'; items: AgendaItem[] };

/** Events from now until the end of tomorrow, refreshed every 15 minutes. */
export function useAgenda(now: Date): AgendaState {
  const [state, setState] = useState<AgendaState>({ status: 'loading' });
  const bucket = Math.floor(now.getTime() / (15 * 60000));

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const perm = await Calendar.getCalendarPermissions();
        if (!perm.granted) {
          if (!cancelled) setState({ status: 'denied' });
          return;
        }
        const cals = await Calendar.getCalendars(Calendar.EntityTypes.EVENT);
        const start = new Date();
        const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 2);
        const events = await Calendar.listEvents(cals, start, end);
        const items = events
          .map((e) => ({
            id: e.id,
            title: e.title || 'Busy',
            start: new Date(e.startDate),
            allDay: !!e.allDay,
            location: e.location || undefined,
          }))
          .sort((a, b) => a.start.getTime() - b.start.getTime());
        if (!cancelled) setState({ status: 'ready', items });
      } catch {
        if (!cancelled) setState({ status: 'error' });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [bucket]);

  return state;
}
