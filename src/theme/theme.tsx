import { createContext, ReactNode, useContext } from 'react';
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

export function useSettingsThemeName(): ThemeName {
  return useColorScheme() === 'light' ? 'light' : 'dark';
}
