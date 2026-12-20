import { createContext, ReactNode, useContext, useMemo } from 'react';

import { ColorTokens, darkColors, lightColors, nightColors } from './tokens';

/** The settings app, styled like the website: near-black page, graphite cards, brass accent. */
const appColors: ColorTokens = { ...darkColors, canvas: '#050403', surface1: '#161310', surface2: '#292622', hairline: '#292622' };

export type ThemeName = 'dark' | 'night' | 'light' | 'app';

const byName: Record<ThemeName, ColorTokens> = { dark: darkColors, night: nightColors, light: lightColors, app: appColors };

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

/** The settings app always uses the website's dark look. */
export function useSettingsThemeName(): ThemeName {
  return 'app';
}
