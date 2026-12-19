import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { defaultNight, NightSettings } from './night';

export type FaceKind = 'monolith' | 'stack' | 'dial' | 'dual';

export type WidgetRef =
  | { kind: 'alarm' }
  | { kind: 'agenda' }
  | { kind: 'battery' }
  | { kind: 'hosted'; widgetId: number; label?: string };

export interface Settings {
  face: FaceKind;
  use24h: boolean;
  secondZone: { tz: string; label: string };
  night: NightSettings;
  /** Display opacity at night, 0.3 to 1. */
  nightBrightness: number;
  /** Close the display when the phone is unplugged. */
  closeOnUnplug: boolean;
  stacks: [WidgetRef[], WidgetRef[]];
}

function systemUses24h(): boolean {
  try {
    const hc = new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions().hourCycle;
    return hc === 'h23' || hc === 'h24';
  } catch {
    return false;
  }
}

export const defaultSettings: Settings = {
  face: 'monolith',
  use24h: systemUses24h(),
  secondZone: { tz: 'Europe/London', label: 'London' },
  night: defaultNight,
  nightBrightness: 0.45,
  closeOnUnplug: true,
  stacks: [[{ kind: 'alarm' }, { kind: 'agenda' }], [{ kind: 'battery' }]],
};

const KEY = 'nightstand.settings.v1';

interface Ctx {
  settings: Settings;
  ready: boolean;
  update: (patch: Partial<Settings>) => void;
}

const SettingsContext = createContext<Ctx>({ settings: defaultSettings, ready: false, update: () => {} });

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setSettings({ ...defaultSettings, ...JSON.parse(raw) });
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const value = useMemo(() => ({ settings, ready, update }), [settings, ready, update]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export const useSettings = () => useContext(SettingsContext);
