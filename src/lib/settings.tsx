import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { defaultLayoutPrefs, LayoutPrefs } from './layouts';
import { defaultLook, Look } from './looks';
import { defaultNight, NightSettings } from './night';

export type FaceKind = 'monolith' | 'stack' | 'dial' | 'dual' | 'trio' | 'wide' | 'mirror' | 'focus' | 'quad' | 'banner';

export type WidgetRef =
  | { kind: 'alarm' }
  | { kind: 'agenda' }
  | { kind: 'battery' }
  | { kind: 'hosted'; widgetId: number; label?: string };

export interface Settings {
  face: FaceKind;
  /** Colors, digits font, glow and backdrop of the display. */
  look: Look;
  use24h: boolean;
  secondZone: { tz: string; label: string };
  night: NightSettings;
  /** Display opacity at night, 0.3 to 1. */
  nightBrightness: number;
  /** Close the display when the phone is unplugged. */
  closeOnUnplug: boolean;
  /** Up to four widget stacks. Layouts pick which ones they show. */
  stacks: WidgetRef[][];
  layout: LayoutPrefs;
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
  look: defaultLook,
  use24h: systemUses24h(),
  secondZone: { tz: 'Europe/London', label: 'London' },
  night: defaultNight,
  nightBrightness: 0.45,
  closeOnUnplug: true,
  stacks: [[{ kind: 'alarm' }, { kind: 'agenda' }], [{ kind: 'battery' }], [], []],
  layout: defaultLayoutPrefs,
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
        if (raw) {
          const saved = JSON.parse(raw);
          const stacks: WidgetRef[][] = [...(saved.stacks ?? defaultSettings.stacks)];
          while (stacks.length < 4) stacks.push([]);
          setSettings({ ...defaultSettings, ...saved, stacks, look: { ...defaultLook, ...saved.look }, layout: { ...defaultLayoutPrefs, ...saved.layout } });
        }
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
