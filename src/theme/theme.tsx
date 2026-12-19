import { createContext, ReactNode, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';

import { ColorTokens, darkColors, lightColors, nightColors } from './tokens';

export type ThemeName = 'dark' | 'night' | 'light';

const byName: Record<ThemeName, ColorTokens> = { dark: darkColors, night: nightColors, light: lightColors };

const ThemeContext = createContext<ColorTokens>(darkColors);

/** Wrap a subtree in a theme. The ambient display uses dark or night; settings follow the system. */
export function Theme({ name, children }: { name: ThemeName; children: ReactNode }) {
  return <ThemeContext.Provider value={byName[name]}>{children}</ThemeContext.Provider>;
}

export const useColors = () => useContext(ThemeContext);

/** Replace a few colors of the surrounding theme, e.g. the clock and accent of a look. */
export function ThemeOverride({ colors, children }: { colors: Partial<ColorTokens>; children: ReactNode }) {
  const base = useContext(ThemeContext);
  const value = useMemo(() => ({ ...base, ...colors }), [base, colors]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useSettingsThemeName(): ThemeName {
  return useColorScheme() === 'light' ? 'light' : 'dark';
}
